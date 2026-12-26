"use client";

import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type SyntheticEvent,
} from "react";
import { flushSync } from "react-dom";

import { useIsHydrated } from "@/lib/use-is-hydrated";

import { submitContact } from "./actions";
import styles from "./contact-form.module.css";
import {
  initialContactState,
  readContactValues,
  type ContactField,
  type ContactState,
  type ContactStatus,
} from "./contact-state";
import { findInvalidFields, isFieldValid } from "./contact-validation";
import { useAfterPress } from "./use-after-press";

const statusMessages: Readonly<Record<ContactStatus, string>> = {
  idle: "",
  success: "Hemos recibido su consulta. Nos pondremos en contacto con usted.",
  invalid: "Revise los datos del formulario.",
  error: "No se ha podido enviar la consulta. Inténtelo de nuevo más tarde.",
  demo: "Formulario en pruebas: todavía no se envían mensajes",
};

const fieldErrors: Readonly<Record<ContactField, string>> = {
  name: "Escriba su nombre, de hasta 100 caracteres.",
  email: "Escriba una dirección de correo completa, como nombre@ejemplo.es.",
  phone: "Escriba un teléfono válido o deje el campo vacío.",
  message: "Escriba su consulta, de hasta 2000 caracteres.",
  privacyAccepted: "Para enviar la consulta debe aceptar la política de privacidad.",
};

// Keeps what the visitor wrote when the request does not reach the web server.
async function submitFromBrowser(
  previousState: ContactState,
  formData: FormData,
): Promise<ContactState> {
  try {
    return await submitContact(previousState, formData);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Contact form could not be sent", error);
    return { status: "error", values: readContactValues(formData), invalidFields: [] };
  }
}

function isContactField(name: string): name is ContactField {
  return Object.hasOwn(fieldErrors, name);
}

// Name of the field of the form where the event happened.
function eventField(event: SyntheticEvent): ContactField | undefined {
  const name = event.target instanceof Element ? event.target.getAttribute("name") : null;
  return name !== null && isContactField(name) ? name : undefined;
}

export function ContactForm() {
  // Without JavaScript the form only works if it receives the Server Action itself.
  const isHydrated = useIsHydrated();
  const [state, formAction, isPending] = useActionState(
    isHydrated ? submitFromBrowser : submitContact,
    initialContactState,
  );
  // Answer of the API that a later submission or a new consultation has left out of date.
  const [staleState, setStaleState] = useState<ContactState | null>(null);
  const { status, invalidFields: rejectedFields } =
    state === staleState ? initialContactState : state;
  const { values } = state;
  // Fields checked in the browser since the last answer of the API: true if they are valid.
  const [checked, setChecked] = useState<Partial<Record<ContactField, boolean>>>({});
  const editedFields = useRef(new Set<ContactField>());
  // Error for screen readers when the focus does not move to its field. The number makes
  // them read the same text again.
  const [announcement, setAnnouncement] = useState({ id: 0, text: "" });
  const afterPress = useAfterPress();
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state.status === "idle") return;
    const [firstInvalid] = state.invalidFields;
    if (firstInvalid !== undefined) {
      focusInvalidField(firstInvalid);
      return;
    }
    // The message appears below the button, which may be the end of the screen.
    statusRef.current?.scrollIntoView({ block: "nearest" });
  }, [state]);

  function announce(text: string): void {
    setAnnouncement(({ id }) => ({ id: id + 1, text }));
  }

  // Moving the focus reads the error of the field, but not if the focus is already there.
  function focusInvalidField(field: ContactField): void {
    const input = formRef.current?.querySelector<HTMLElement>(`#${field}`);
    if (input === document.activeElement) announce(fieldErrors[field]);
    else input?.focus();
  }

  function hasError(field: ContactField): boolean {
    const isChecked = checked[field];
    return isChecked === undefined ? rejectedFields.includes(field) : !isChecked;
  }

  function checkField(form: HTMLFormElement, field: ContactField): boolean {
    const isFieldNowValid = isFieldValid(field, readContactValues(new FormData(form)));
    setChecked((previous) => ({ ...previous, [field]: isFieldNowValid }));
    return isFieldNowValid;
  }

  // While writing, only the fields already checked are updated: a new error waits until
  // the visitor leaves the field. The box has nothing to finish writing.
  function handleChange(event: FormEvent<HTMLFormElement>): void {
    const field = eventField(event);
    if (field === undefined) return;
    editedFields.current.add(field);
    if (status === "success") setStaleState(state);
    if (field === "privacyAccepted" || field in checked || hasError(field)) {
      checkField(event.currentTarget, field);
    }
  }

  function handleBlur(event: FormEvent<HTMLFormElement>): void {
    const field = eventField(event);
    if (field === undefined || !editedFields.current.has(field)) return;
    const form = event.currentTarget;
    const hadError = hasError(field);
    afterPress.run(() => {
      if (checkField(form, field)) announce("");
      else if (!hadError) announce(fieldErrors[field]);
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    const form = event.currentTarget;
    const invalidFields = findInvalidFields(readContactValues(new FormData(form)));
    afterPress.cancel();
    // The errors must be in the page before the focus moves, to be read with their field.
    flushSync(() => {
      announce("");
      // From here, an accepted form shows only what the API answers.
      setStaleState(state);
      setChecked(Object.fromEntries(invalidFields.map((field) => [field, false])));
    });
    const [firstInvalid] = invalidFields;
    if (firstInvalid === undefined) {
      editedFields.current.clear();
      return;
    }
    event.preventDefault();
    focusInvalidField(firstInvalid);
  }

  function describeField(field: ContactField, hintId?: string) {
    const isInvalid = hasError(field);
    const describedBy = [hintId, isInvalid ? `${field}-error` : undefined]
      .filter((id) => id !== undefined)
      .join(" ");
    return {
      ...(isInvalid && { "aria-invalid": true }),
      ...(describedBy !== "" && { "aria-describedby": describedBy }),
    };
  }

  function renderError(field: ContactField) {
    if (!hasError(field)) return null;
    return <span id={`${field}-error`} className={styles.error}>{fieldErrors[field]}</span>;
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className={styles.form}
      aria-busy={isPending}
      // Without JavaScript the browser checks the fields with its own messages.
      noValidate={isHydrated}
      onChange={handleChange}
      onBlur={handleBlur}
      onSubmit={handleSubmit}
    >
      <p className={styles.field}>
        <label htmlFor="name">Nombre</label>
        <input id="name" name="name" autoComplete="name" defaultValue={values.name} required {...describeField("name")} />
        {renderError("name")}
      </p>
      <p className={styles.field}>
        <label htmlFor="email">Correo electrónico</label>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={values.email} required {...describeField("email")} />
        {renderError("email")}
      </p>
      <p className={styles.field}>
        <label htmlFor="phone">Teléfono (opcional)</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" pattern="\+?[0-9 ]{9,20}" defaultValue={values.phone} {...describeField("phone", "phone-hint")} />
        <span id="phone-hint" className={styles.hint}>
          De 9 a 20 caracteres: solo números y espacios, con el prefijo + si hace falta.
        </span>
        {renderError("phone")}
      </p>
      <p className={styles.field}>
        <label htmlFor="message">Consulta</label>
        <textarea id="message" name="message" rows={7} defaultValue={values.message} required {...describeField("message", "message-hint")} />
        <span id="message-hint" className={styles.hint}>Hasta 2000 caracteres.</span>
        {renderError("message")}
      </p>
      <p className={styles.consent}>
        <input id="privacyAccepted" name="privacyAccepted" type="checkbox" defaultChecked={values.privacyAccepted} required {...describeField("privacyAccepted")} />
        <label htmlFor="privacyAccepted">
          He leído y acepto la{" "}
          {/* In a new tab, so that the visitor does not lose the message. */}
          <Link href="/privacidad" target="_blank">
            política de privacidad
            <span className="visually-hidden"> (se abre en otra pestaña)</span>
          </Link>
        </label>
        {renderError("privacyAccepted")}
      </p>
      <p className="visually-hidden" aria-live="polite">
        <span key={announcement.id}>{announcement.text}</span>
      </p>
      <button type="submit" className={`button ${styles.submit}`} disabled={isPending}>
        {isPending ? "Enviando…" : "Enviar consulta"}
      </button>
      <p ref={statusRef} role="status" className={styles.status} data-status={status}>
        {statusMessages[status]}
      </p>
    </form>
  );
}

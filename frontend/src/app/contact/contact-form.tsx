"use client";

import { useActionState } from "react";

import { submitContact, type ContactState, type ContactStatus } from "./actions";

const initialState: ContactState = {
  status: "idle",
  values: { name: "", email: "", phone: "", message: "" },
};

const statusMessages: Readonly<Record<ContactStatus, string>> = {
  idle: "",
  success: "Hemos recibido su consulta. Nos pondremos en contacto con usted.",
  invalid: "Revise los datos del formulario.",
  error: "No se ha podido enviar la consulta. Inténtelo de nuevo más tarde.",
};

export function ContactForm() {
  const [{ status, values }, formAction, isPending] = useActionState(
    submitContact,
    initialState,
  );

  return (
    <form action={formAction}>
      <p>
        <label htmlFor="name">Nombre</label>
        <input id="name" name="name" autoComplete="name" maxLength={100} defaultValue={values.name} required />
      </p>
      <p>
        <label htmlFor="email">Correo electrónico</label>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={values.email} required />
      </p>
      <p>
        <label htmlFor="phone">Teléfono (opcional)</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" pattern="\+?[0-9 ]{9,20}" defaultValue={values.phone} />
      </p>
      <p>
        <label htmlFor="message">Consulta</label>
        <textarea id="message" name="message" maxLength={2000} defaultValue={values.message} required />
      </p>
      <p>
        <input id="privacyAccepted" name="privacyAccepted" type="checkbox" required />
        <label htmlFor="privacyAccepted">
          He leído y acepto la <a href="/privacidad">política de privacidad</a>
        </label>
      </p>
      <button type="submit" disabled={isPending}>Enviar</button>
      <p role="status">{statusMessages[status]}</p>
    </form>
  );
}

import type { ContactField, ContactValues } from "./contact-state.ts";

const phonePattern = /^\+?[0-9 ]{9,20}$/;
const localPartPattern =
  /^[^\s\p{Cc}\p{Cf}@.,:;<>()[\]\\"]+(\.[^\s\p{Cc}\p{Cf}@.,:;<>()[\]\\"]+)*$/u;
const domainLabelPattern = /^([a-zA-Z0-9-]|[^\p{ASCII}\s\p{Cc}\p{Cf}])+$/u;
// The last label ends in a letter. Only the API knows how the international ones end.
const numericEndPattern = /^[a-zA-Z0-9-]*[0-9]$/;

// Structure required by EmailStr, which also takes "Ana <ana@example.com>". It never rejects
// what the API accepts; the API still rejects a few more, such as reserved domains.
function isEmail(text: string): boolean {
  const address = /^.*<(.+)>$/.exec(text)?.[1]?.trim() ?? text;
  const [localPart = "", domain = "", ...rest] = address.split("@");
  // The API also takes the full stops of other scripts.
  const labels = domain.split(/[.\u3002\uff0e\uff61]/);
  return (
    address.length <= 254 &&
    rest.length === 0 &&
    localPartPattern.test(localPart) &&
    labels.length > 1 &&
    labels.every(
      (label) =>
        domainLabelPattern.test(label) && !label.startsWith("-") && !label.endsWith("-"),
    ) &&
    !numericEndPattern.test(labels.at(-1) ?? "")
  );
}

// Python counts characters, not UTF-16 units.
function hasLength(text: string, max: number): boolean {
  const { length } = [...text];
  return length >= 1 && length <= max;
}

// Mirrors ContactRequest in backend/schemas.py, which always has the last word. The values
// come trimmed from `readContactValues`.
const isValid: Readonly<Record<ContactField, (values: ContactValues) => boolean>> = {
  name: ({ name }) => hasLength(name, 100),
  email: ({ email }) => isEmail(email),
  phone: ({ phone }) => phone === "" || phonePattern.test(phone),
  message: ({ message }) => hasLength(message, 2000),
  privacyAccepted: ({ privacyAccepted }) => privacyAccepted,
};

export function isFieldValid(field: ContactField, values: ContactValues): boolean {
  return isValid[field](values);
}

export function findInvalidFields(values: ContactValues): ContactField[] {
  // In the order of the form, to move the focus to the first one.
  const fields = ["name", "email", "phone", "message", "privacyAccepted"] as const;
  return fields.filter((field) => !isFieldValid(field, values));
}

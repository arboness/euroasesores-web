"use server";

// Relative imports with extension: Node runs this file directly in the tests.
import {
  initialContactState,
  readContactValues,
  type ContactField,
  type ContactState,
} from "./contact-state.ts";
import { findInvalidFields } from "./contact-validation.ts";

// Mirrors ContactRequest in backend/schemas.py.
type ContactRequest = Readonly<{
  name: string;
  email: string;
  phone: string | null;
  message: string;
  privacy_accepted: boolean;
}>;

// In the order of the form.
const requestFields: readonly (readonly [keyof ContactRequest, ContactField])[] = [
  ["name", "name"],
  ["email", "email"],
  ["phone", "phone"],
  ["message", "message"],
  ["privacy_accepted", "privacyAccepted"],
];

// Reads only `loc` from each FastAPI validation error: the rest echoes personal data.
async function readInvalidFields(response: Response): Promise<ContactField[]> {
  const body: unknown = await response.json().catch(() => null);
  if (typeof body !== "object" || body === null || !("detail" in body)) return [];
  if (!Array.isArray(body.detail)) return [];

  const rejected = new Set<unknown>();
  for (const item of body.detail as unknown[]) {
    if (typeof item !== "object" || item === null || !("loc" in item)) continue;
    if (Array.isArray(item.loc) && item.loc[0] === "body") rejected.add(item.loc[1]);
  }
  return requestFields
    .filter(([requestField]) => rejected.has(requestField))
    .map(([, field]) => field);
}

export async function submitContact(
  _previousState: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values = readContactValues(formData);
  const backendUrl = process.env.BACKEND_URL;
  // Demo deployment without the API: check the fields, but never pretend to send them.
  if (backendUrl === undefined || backendUrl.trim() === "") {
    const invalidFields = findInvalidFields(values);
    return { status: invalidFields.length > 0 ? "invalid" : "demo", values, invalidFields };
  }

  const contact: ContactRequest = {
    name: values.name,
    email: values.email,
    phone: values.phone === "" ? null : values.phone,
    message: values.message,
    privacy_accepted: values.privacyAccepted,
  };

  try {
    const response = await fetch(`${backendUrl}/api/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contact),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return { ...initialContactState, status: "success" };

    // Log the status only: the response body may echo personal data.
    console.error("Contact request rejected with status", response.status);
    if (response.status === 422) {
      return { status: "invalid", values, invalidFields: await readInvalidFields(response) };
    }
    return { status: "error", values, invalidFields: [] };
  } catch (error) {
    console.error("Contact request failed", error);
    return { status: "error", values, invalidFields: [] };
  }
}

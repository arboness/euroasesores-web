"use server";

// Mirrors ContactRequest in backend/schemas.py.
type ContactRequest = Readonly<{
  name: string;
  email: string;
  phone: string | null;
  message: string;
  privacy_accepted: boolean;
}>;

export type ContactStatus = "idle" | "success" | "invalid" | "error";
export type ContactValues = Readonly<{
  name: string;
  email: string;
  phone: string;
  message: string;
}>;
export type ContactState = Readonly<{ status: ContactStatus; values: ContactValues }>;

function readText(formData: FormData, field: keyof ContactValues): string {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export async function submitContact(
  _previousState: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values: ContactValues = {
    name: readText(formData, "name"),
    email: readText(formData, "email"),
    phone: readText(formData, "phone"),
    // Browsers submit line breaks as CRLF, which would count twice towards maxLength.
    message: readText(formData, "message").replaceAll("\r\n", "\n"),
  };
  const contact: ContactRequest = {
    ...values,
    phone: values.phone === "" ? null : values.phone,
    privacy_accepted: formData.get("privacyAccepted") === "on",
  };

  try {
    const backendUrl = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";
    const response = await fetch(`${backendUrl}/api/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contact),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) {
      return {
        status: "success",
        values: { name: "", email: "", phone: "", message: "" },
      };
    }
    // Log the status only: the response body may echo personal data.
    console.error("Contact request rejected with status", response.status);
    return { status: response.status === 422 ? "invalid" : "error", values };
  } catch (error) {
    console.error("Contact request failed", error);
    return { status: "error", values };
  }
}

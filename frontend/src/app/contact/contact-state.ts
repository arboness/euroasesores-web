export type ContactValues = Readonly<{
  name: string;
  email: string;
  phone: string;
  message: string;
  privacyAccepted: boolean;
}>;
export type ContactField = keyof ContactValues;
export type ContactStatus = "idle" | "success" | "invalid" | "error" | "demo";
export type ContactState = Readonly<{
  status: ContactStatus;
  values: ContactValues;
  // Fields rejected by the server, in the order of the form.
  invalidFields: readonly ContactField[];
}>;

export const initialContactState: ContactState = {
  status: "idle",
  values: { name: "", email: "", phone: "", message: "", privacyAccepted: false },
  invalidFields: [],
};

export function readContactValues(formData: FormData): ContactValues {
  const readText = (field: ContactField): string => {
    const value = formData.get(field);
    return typeof value === "string" ? value.trim() : "";
  };
  return {
    name: readText("name"),
    email: readText("email"),
    phone: readText("phone"),
    // Browsers submit line breaks as CRLF, which would count twice towards the limit.
    message: readText("message").replaceAll("\r\n", "\n"),
    privacyAccepted: formData.get("privacyAccepted") === "on",
  };
}

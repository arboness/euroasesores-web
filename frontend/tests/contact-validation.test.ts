import assert from "node:assert/strict";
import { test } from "node:test";

import type { ContactField, ContactValues } from "../src/app/contact/contact-state.ts";
import { readContactValues } from "../src/app/contact/contact-state.ts";
import { findInvalidFields, isFieldValid } from "../src/app/contact/contact-validation.ts";

const validValues: ContactValues = {
  name: "Ana Pérez",
  email: "ana@example.com",
  phone: "+34 600 000 000",
  message: "Necesito asesoramiento fiscal.",
  privacyAccepted: true,
};

function accepts(field: ContactField, value: string | boolean): boolean {
  return isFieldValid(field, { ...validValues, [field]: value });
}

test("a complete contact has no invalid fields and the phone is optional", () => {
  assert.deepEqual(findInvalidFields(validValues), []);
  assert.deepEqual(findInvalidFields({ ...validValues, phone: "" }), []);
});

test("an empty form lists the required fields in the order of the form", () => {
  assert.deepEqual(
    findInvalidFields({ name: "", email: "", phone: "", message: "", privacyAccepted: false }),
    ["name", "email", "message", "privacyAccepted"],
  );
});

for (const [field, limit] of [["name", 100], ["message", 2000]] as const) {
  test(`${field} accepts from 1 to ${limit} characters, counted as Python does`, () => {
    assert.equal(accepts(field, ""), false);
    assert.equal(accepts(field, "a"), true);
    assert.equal(accepts(field, "a".repeat(limit)), true);
    assert.equal(accepts(field, "a".repeat(limit + 1)), false);
    assert.equal(accepts(field, "😀".repeat(limit)), true);
  });
}

test("the phone follows the pattern of the API", () => {
  for (const phone of ["986912424", "+34 986 912 424", "+123456789", "1".repeat(20)]) {
    assert.equal(accepts("phone", phone), true, phone);
  }
  for (const phone of ["12345678", "1".repeat(21), "986-912-424", "34+986912424", "abc"]) {
    assert.equal(accepts("phone", phone), false, phone);
  }
});

test("the email needs a name, an @ and a full domain", () => {
  for (const email of ["a@b.es", "ana.perez+web@sub.example.com", "ana@peña.es"]) {
    assert.equal(accepts("email", email), true, email);
  }
  for (const email of ["ana", "ana@", "@example.com", "ana@example", "ana@.es", "a..b@example.com", ".ana@example.com", "ana perez@example.com", "ana@example.com,", "ana@-example.com", "ana@example.1"]) {
    assert.equal(accepts("email", email), false, email);
  }
});

const validFields: Readonly<Record<string, string>> = {
  name: "Ana Pérez",
  email: "ana@example.com",
  phone: "",
  message: "Necesito asesoramiento fiscal.",
  privacyAccepted: "on",
};

// Reads the form the way the server action does: trimmed, with CRLF turned into LF.
function readForm(fields: Readonly<Record<string, string>>): ContactValues {
  const formData = new FormData();
  for (const [field, value] of Object.entries({ ...validFields, ...fields })) {
    formData.set(field, value);
  }
  return readContactValues(formData);
}

function formIsValidWith(fields: Readonly<Record<string, string>>): boolean {
  return findInvalidFields(readForm(fields)).length === 0;
}

test("an empty submission lists every required field, and the phone is not among them", () => {
  const formData = new FormData();
  assert.deepEqual(findInvalidFields(readContactValues(formData)), [
    "name",
    "email",
    "message",
    "privacyAccepted",
  ]);
});

test("fields made only of spaces, tabs or line breaks count as empty, the phone as absent", () => {
  assert.deepEqual(
    findInvalidFields(
      readForm({ name: "   ", email: "  ", phone: "   ", message: " \r\n\t ", privacyAccepted: "on" }),
    ),
    ["name", "email", "message"],
  );
});

test("a name of 100 characters is accepted with spaces around it, and 101 is rejected", () => {
  assert.equal(formIsValidWith({ name: `  ${"a".repeat(100)}  ` }), true);
  assert.equal(formIsValidWith({ name: `  ${"a".repeat(101)}  ` }), false);
});

test("accented letters and emojis count one character each, as Python counts them", () => {
  assert.equal(formIsValidWith({ name: "ñ".repeat(100) }), true);
  assert.equal(formIsValidWith({ name: "ñ".repeat(101) }), false);
  assert.equal(formIsValidWith({ name: "😀".repeat(100) }), true);
  assert.equal(formIsValidWith({ name: "😀".repeat(101) }), false);
});

test("a CRLF line break in the message counts as one character, not two", () => {
  assert.equal(formIsValidWith({ message: `${"a".repeat(1998)}\r\nb` }), true);
  assert.equal(formIsValidWith({ message: `${"a".repeat(1999)}\r\nb` }), false);
  assert.equal(formIsValidWith({ message: `${"a".repeat(1999)}\nb` }), false);
});

test("the message of 2000 emojis is accepted and one emoji more is rejected", () => {
  assert.equal(formIsValidWith({ message: "😀".repeat(2000) }), true);
  assert.equal(formIsValidWith({ message: "😀".repeat(2001) }), false);
});

test("a privacy box that is not ticked, or sent with another value, is rejected", () => {
  assert.equal(readForm({ privacyAccepted: "on" }).privacyAccepted, true);
  assert.equal(formIsValidWith({ privacyAccepted: "" }), false);
  assert.equal(formIsValidWith({ privacyAccepted: "off" }), false);
  assert.equal(formIsValidWith({ privacyAccepted: "false" }), false);
  const withoutPrivacy = new FormData();
  for (const [field, value] of Object.entries(validFields)) {
    if (field !== "privacyAccepted") withoutPrivacy.set(field, value);
  }
  assert.deepEqual(findInvalidFields(readContactValues(withoutPrivacy)), ["privacyAccepted"]);
});

test("phones with spaces around them are trimmed, and the pattern allows a plus with a space", () => {
  assert.equal(formIsValidWith({ phone: "  986 912 424  " }), true);
  assert.equal(formIsValidWith({ phone: "+ 986912424" }), true);
  assert.equal(formIsValidWith({ phone: "123456789" }), true);
  assert.equal(formIsValidWith({ phone: `+${"1".repeat(20)}` }), true);
  assert.equal(formIsValidWith({ phone: `+${"1".repeat(21)}` }), false);
  assert.equal(formIsValidWith({ phone: "+" }), false);
  assert.equal(formIsValidWith({ phone: "+34\u00a0986912424" }), false);
});

test("an email of 254 characters is accepted and one of 255 is rejected", () => {
  const domain = (tld: string): string => `${"b".repeat(63)}.${"c".repeat(63)}.${tld}.es`;
  const longest = `${"a".repeat(64)}@${domain("d".repeat(58))}`;
  const tooLong = `${"a".repeat(64)}@${domain("d".repeat(59))}`;
  assert.equal(longest.length, 254);
  assert.equal(tooLong.length, 255);
  assert.equal(formIsValidWith({ email: longest }), true);
  assert.equal(formIsValidWith({ email: tooLong }), false);
});

test("an email with spaces around it is trimmed before it is checked", () => {
  assert.equal(formIsValidWith({ email: "  ana@example.com \n" }), true);
});

test("an email with a 65-character local part is accepted, as the API accepts it", () => {
  assert.equal(formIsValidWith({ email: `${"a".repeat(65)}@example.com` }), true);
});

test("emails that the API rejects are rejected by the form too", () => {
  for (const email of [
    '"ana b"@example.com',
    "ana@[127.0.0.1]",
    "ana@example.com.",
    "ana@localhost",
    "ana@example",
    "ana@exa_mple.com",
    "ana@@example.com",
    "ana@192.168.0.1",
    "ana\u00a0@example.com",
    "ana@exa\u200bmple.com",
    "ana@example-.com",
    "ana@example.a1",
    "Ana <ana>",
    "Ana <ana@example.com> Pérez",
  ]) {
    assert.equal(formIsValidWith({ email }), false, email);
  }
});

test("international emails that the API accepts are accepted by the form", () => {
  for (const email of [
    "José@example.com",
    "ñ@ñ.es",
    "ana@例子.测试",
    "ana@xn--e1afmkfd.xn--p1ai",
    "ana'o@example.com",
    "ana!#$%@example.com",
    "a@b.c",
    // Letters followed by a combining mark, as some systems write "ñ" and "é".
    "pen\u0303a@example.com",
    "ana@pen\u0303a.es",
    "ana@हिन्दी.भारत",
    "ana@例子。测试",
    "😀@example.com",
    "ana@example.1a",
    "Ana Pérez <ana@example.com>",
    '"Pérez, <Ana>" <ana@example.com>',
  ]) {
    assert.equal(formIsValidWith({ email }), true, email);
  }
});

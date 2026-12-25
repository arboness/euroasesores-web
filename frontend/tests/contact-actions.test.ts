import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { inspect } from "node:util";

import { submitContact, type ContactState } from "../src/app/contact/actions.ts";

const initialState: ContactState = {
  status: "idle",
  values: { name: "", email: "", phone: "", message: "" },
};
const validFields = {
  name: "Ana Pérez",
  email: "ana@example.com",
  phone: "+34 600 000 000",
  message: "Necesito asesoramiento fiscal.",
  privacyAccepted: "on",
};
const { privacyAccepted: _privacyAccepted, ...validValues } = validFields;

const fetchMock = mock.method(globalThis, "fetch");
const logMock = mock.method(console, "error");

function submit(fields: Readonly<Record<string, string>>): Promise<ContactState> {
  const formData = new FormData();
  for (const [field, value] of Object.entries(fields)) {
    formData.set(field, value);
  }
  return submitContact(initialState, formData);
}

// The body echoes the contact, as FastAPI does on a 422, to detect if it is logged.
function respondWith(status: number): void {
  fetchMock.mock.mockImplementation(
    async () => new Response(JSON.stringify(validValues), { status }),
  );
}

function sentBody(): Record<string, unknown> {
  const body = fetchMock.mock.calls[0]?.arguments[1]?.body;
  assert.ok(typeof body === "string");
  return JSON.parse(body) as Record<string, unknown>;
}

function loggedText(): string {
  return inspect(
    logMock.mock.calls.map((call) => call.arguments),
    { depth: null },
  );
}

function assertNoPersonalDataLogged(): void {
  for (const value of Object.values(validValues)) {
    assert.ok(!loggedText().includes(value));
  }
}

beforeEach(() => {
  process.env.BACKEND_URL = "http://backend.test";
  fetchMock.mock.resetCalls();
  logMock.mock.resetCalls();
  logMock.mock.mockImplementation(() => undefined);
  respondWith(201);
});

test("sends the contact to the API and clears the form", async () => {
  assert.deepEqual(await submit(validFields), {
    status: "success",
    values: initialState.values,
  });
  const [url, options] = fetchMock.mock.calls[0]?.arguments ?? [];
  assert.equal(url, "http://backend.test/api/contacts");
  assert.equal(options?.method, "POST");
  assert.equal(new Headers(options?.headers).get("Content-Type"), "application/json");
  assert.deepEqual(sentBody(), { ...validValues, privacy_accepted: true });
  assert.equal(logMock.mock.callCount(), 0);
});

test("sends privacy_accepted as false when the box is not checked", async () => {
  await submit(validValues);
  assert.equal(sentBody().privacy_accepted, false);
});

test("sends an empty phone as null", async () => {
  await submit({ ...validFields, phone: "  " });
  assert.equal(sentBody().phone, null);
});

test("sends message line breaks as a single character", async () => {
  await submit({ ...validFields, message: "uno\r\ndos" });
  assert.equal(sentBody().message, "uno\ndos");
});

for (const [httpStatus, status] of [
  [422, "invalid"],
  [404, "error"],
  [500, "error"],
] as const) {
  test(`keeps the values and logs only the status on a ${httpStatus}`, async () => {
    respondWith(httpStatus);
    assert.deepEqual(await submit(validFields), { status, values: validValues });
    assert.match(loggedText(), new RegExp(String(httpStatus)));
    assertNoPersonalDataLogged();
  });
}

test("keeps the values and logs the failure when the API is unreachable", async () => {
  fetchMock.mock.mockImplementation(async () => {
    throw new TypeError("fetch failed");
  });
  assert.deepEqual(await submit(validFields), { status: "error", values: validValues });
  assert.match(loggedText(), /fetch failed/);
  assertNoPersonalDataLogged();
});

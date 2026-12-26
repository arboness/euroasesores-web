import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { inspect } from "node:util";

import { submitContact } from "../src/app/contact/actions.ts";
import { initialContactState, type ContactState } from "../src/app/contact/contact-state.ts";

const validFields = {
  name: "Ana Pérez",
  email: "ana@example.com",
  phone: "+34 600 000 000",
  message: "Necesito asesoramiento fiscal.",
  privacyAccepted: "on",
};
const { privacyAccepted: _privacyAccepted, ...validTexts } = validFields;
const validValues = { ...validTexts, privacyAccepted: true };

const fetchMock = mock.method(globalThis, "fetch");
const logMock = mock.method(console, "error");

function submit(fields: Readonly<Record<string, string>>): Promise<ContactState> {
  const formData = new FormData();
  for (const [field, value] of Object.entries(fields)) {
    formData.set(field, value);
  }
  return submitContact(initialContactState, formData);
}

// The default body echoes the contact, as FastAPI does on a 422, to detect if it is logged.
function respondWith(status: number, body: string = JSON.stringify(validTexts)): void {
  fetchMock.mock.mockImplementation(async () => new Response(body, { status }));
}

// Same shape as a FastAPI validation error, including the rejected input.
function validationError(...loc: readonly unknown[]) {
  return { type: "value_error", loc, msg: validTexts.message, input: validTexts };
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
  for (const value of Object.values(validTexts)) {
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
    values: initialContactState.values,
    invalidFields: [],
  });
  const [url, options] = fetchMock.mock.calls[0]?.arguments ?? [];
  assert.equal(url, "http://backend.test/api/contacts");
  assert.equal(options?.method, "POST");
  assert.equal(new Headers(options?.headers).get("Content-Type"), "application/json");
  assert.deepEqual(sentBody(), { ...validTexts, privacy_accepted: true });
  assert.equal(logMock.mock.callCount(), 0);
});

test("sends privacy_accepted as false when the box is not checked", async () => {
  await submit(validTexts);
  assert.equal(sentBody().privacy_accepted, false);
});

test("keeps the privacy box as the visitor left it after an error", async () => {
  respondWith(500);
  assert.equal((await submit(validFields)).values.privacyAccepted, true);
  assert.equal((await submit(validTexts)).values.privacyAccepted, false);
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
    assert.deepEqual(await submit(validFields), {
      status,
      values: validValues,
      invalidFields: [],
    });
    assert.match(loggedText(), new RegExp(String(httpStatus)));
    assertNoPersonalDataLogged();
  });
}

test("names the fields rejected by the API and nothing else of the response", async () => {
  const detail = [
    validationError("body", "privacy_accepted"),
    validationError("body", "email"),
    validationError("body", "email"),
    validationError("body", "unknown"),
    validationError("query", "name"),
  ];
  respondWith(422, JSON.stringify({ detail }));
  assert.deepEqual(await submit(validFields), {
    status: "invalid",
    values: validValues,
    invalidFields: ["email", "privacyAccepted"],
  });
  assertNoPersonalDataLogged();
});

for (const body of [
  "<html>",
  "",
  "null",
  "[]",
  '{"detail":"error"}',
  '{"detail":[null,1,{},{"loc":"body"},{"loc":[]},{"loc":["body",{}]}]}',
]) {
  test(`tolerates an unexpected 422 body: ${body || "(empty)"}`, async () => {
    respondWith(422, body);
    assert.deepEqual(await submit(validFields), {
      status: "invalid",
      values: validValues,
      invalidFields: [],
    });
  });
}

test("keeps the values and logs the failure when the API is unreachable", async () => {
  fetchMock.mock.mockImplementation(async () => {
    throw new TypeError("fetch failed");
  });
  assert.deepEqual(await submit(validFields), {
    status: "error",
    values: validValues,
    invalidFields: [],
  });
  assert.match(loggedText(), /fetch failed/);
  assertNoPersonalDataLogged();
});

for (const backendUrl of [undefined, "", "   "]) {
  const label = backendUrl === undefined ? "missing" : JSON.stringify(backendUrl);

  function setBackendUrl(): void {
    // Assigning undefined would store the text "undefined".
    if (backendUrl === undefined) delete process.env.BACKEND_URL;
    else process.env.BACKEND_URL = backendUrl;
  }

  test(`answers a valid contact as a demo when BACKEND_URL is ${label}`, async () => {
    setBackendUrl();
    assert.deepEqual(await submit(validFields), {
      status: "demo",
      values: validValues,
      invalidFields: [],
    });
    assert.equal(fetchMock.mock.callCount(), 0);
    assert.equal(logMock.mock.callCount(), 0);
  });

  test(`names the invalid fields when BACKEND_URL is ${label}`, async () => {
    setBackendUrl();
    assert.deepEqual(await submit({ ...validTexts, name: " ", email: "ana" }), {
      status: "invalid",
      values: { ...validTexts, name: "", email: "ana", privacyAccepted: false },
      invalidFields: ["name", "email", "privacyAccepted"],
    });
    assert.equal(fetchMock.mock.callCount(), 0);
    assert.equal(logMock.mock.callCount(), 0);
  });
}

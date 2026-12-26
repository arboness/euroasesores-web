import assert from "node:assert/strict";
import { test } from "node:test";

import { audiences, findService, services, servicesFor, serviceUrl } from "../src/lib/services.ts";

const expectedSlugs = [
  "contabilidad",
  "fiscal",
  "laboral",
  "mercantil",
  "juridico",
  "financiero",
  "subvenciones",
  "recursos-humanos",
];

function isFilled(text: string): boolean {
  return text.trim().length > 0;
}

test("the website offers exactly the eight services", () => {
  assert.deepEqual(services.map(({ slug }) => slug).sort(), [...expectedSlugs].sort());
});

test("every service has a title, a meta description, a summary and a description", () => {
  for (const service of services) {
    assert.ok(isFilled(service.name), `${service.slug} name`);
    assert.ok(isFilled(service.title), `${service.slug} title`);
    assert.ok(isFilled(service.metaDescription), `${service.slug} metaDescription`);
    assert.ok(isFilled(service.summary), `${service.slug} summary`);
    assert.ok(service.description.length > 0, `${service.slug} description`);
    assert.ok(service.description.every(isFilled), `${service.slug} description`);
  }
});

test("every service lists at least one included item and no blank ones", () => {
  for (const service of services) {
    assert.ok(service.includes.length > 0, service.slug);
    assert.ok(service.includes.every(isFilled), service.slug);
    for (const item of service.extraCost ?? []) {
      assert.ok(isFilled(item), `${service.slug} extraCost`);
    }
  }
});

test("services with an extra cost are never presented as included", () => {
  const extraServices = /contencios|contingencias|departamento laboral|procedimientos/i;
  for (const { slug, summary, metaDescription, description, includes } of services) {
    for (const text of [...description, ...includes]) {
      assert.doesNotMatch(text, extraServices, slug);
    }
    for (const text of [summary, metaDescription]) {
      if (extraServices.test(text)) assert.match(text, /con coste adicional/, slug);
    }
  }
});

test("each slug finds its own service and builds a Spanish URL", () => {
  for (const service of services) {
    assert.equal(findService(service.slug), service);
    assert.equal(serviceUrl(service), `/servicios/${service.slug}`);
    assert.match(service.slug, /^[a-z-]+$/);
  }
});

test("a slug with the wrong case, a space, a trailing slash or an empty value is not found", () => {
  for (const slug of ["Fiscal", "FISCAL", "fiscal/", " fiscal", "recursos_humanos", "", "__proto__"]) {
    assert.equal(findService(slug), undefined, JSON.stringify(slug));
  }
});

test("the selector highlights the services agreed for each kind of client", () => {
  const highlighted = audiences.map((audience) => [
    audience.label,
    servicesFor(audience).map(({ slug }) => slug).sort(),
  ]);
  assert.deepEqual(highlighted, [
    [
      "Autónomo",
      ["contabilidad", "financiero", "fiscal", "juridico", "laboral", "subvenciones"],
    ],
    ["Empresa", [...expectedSlugs].sort()],
    ["Particular", ["financiero", "fiscal", "juridico"]],
  ]);
});

test("every audience points only to existing services, each one once", () => {
  for (const audience of audiences) {
    assert.equal(new Set(audience.services).size, audience.services.length, audience.label);
    for (const slug of audience.services) {
      assert.notEqual(findService(slug), undefined, `${audience.label} ${slug}`);
    }
  }
});

test("the audiences have distinct ids and labels", () => {
  assert.equal(new Set(audiences.map(({ id }) => id)).size, audiences.length);
  assert.equal(new Set(audiences.map(({ label }) => label)).size, audiences.length);
});

test("the highlighted services keep the order of the catalogue", () => {
  const catalogue = services.map(({ slug }) => slug);
  for (const audience of audiences) {
    const slugs = servicesFor(audience).map(({ slug }) => slug);
    assert.deepEqual(slugs, catalogue.filter((slug) => audience.services.includes(slug)), audience.label);
  }
});

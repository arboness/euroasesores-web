import assert from "node:assert/strict";
import { test } from "node:test";

import { arrangeServices } from "../src/lib/service-grid.ts";
import { services, type ServiceSlug } from "../src/lib/services.ts";

// Cards by name and details in brackets, in the order of the page.
function arrange(columns: number, ...openSlugs: ServiceSlug[]): string[] {
  return arrangeServices(services, new Set(openSlugs), columns).map(({ kind, service }) =>
    kind === "detail" ? `[${service.slug}]` : service.slug,
  );
}

const slugs = services.map(({ slug }) => slug);

test("with every card closed, the list is the catalogue at any number of columns", () => {
  for (const columns of [1, 2, 3, 4, 8]) assert.deepEqual(arrange(columns), slugs);
});

test("the detail goes after the last card of the row of its card", () => {
  assert.deepEqual(arrange(1, "contabilidad").slice(0, 3), ["contabilidad", "[contabilidad]", "fiscal"]);
  assert.deepEqual(arrange(2, "contabilidad").slice(0, 4), ["contabilidad", "fiscal", "[contabilidad]", "laboral"]);
  assert.deepEqual(arrange(4, "contabilidad").slice(3, 6), ["mercantil", "[contabilidad]", "juridico"]);
  assert.deepEqual(arrange(4, "mercantil"), arrange(4, "contabilidad").with(4, "[mercantil]"));
});

test("a detail of the last row closes the list, even if the row is not complete", () => {
  assert.equal(arrange(3, "subvenciones").at(-1), "[subvenciones]");
  assert.equal(arrange(4, "juridico").at(-1), "[juridico]");
});

test("several details of a row keep the order of their cards", () => {
  assert.deepEqual(arrange(2, "fiscal", "contabilidad", "laboral").slice(0, 7), [
    "contabilidad",
    "fiscal",
    "[contabilidad]",
    "[fiscal]",
    "laboral",
    "mercantil",
    "[laboral]",
  ]);
});

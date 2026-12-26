import assert from "node:assert/strict";
import { test } from "node:test";

import { services } from "../src/lib/services.ts";
import { company, headOffice, offices, partners } from "../src/lib/site.ts";
import { organizationData, serviceData } from "../src/lib/structured-data.ts";

type Node = Record<string, unknown>;

function graphOf(data: { "@graph": readonly Node[] }): Node[] {
  return [...data["@graph"]];
}

function organization(): Node {
  const node = graphOf(organizationData).find((item) => item["@type"] === "Organization");
  assert.ok(node !== undefined, "no Organization");
  return node;
}

function address(node: Node): Node {
  assert.ok(typeof node.address === "object" && node.address !== null);
  return node.address as Node;
}

// Forces JSON-LD to be serializable: an undefined value would disappear silently.
function roundTrip<T>(data: T): T {
  return JSON.parse(JSON.stringify(data)) as T;
}

test("organization JSON-LD survives serialization without losing data", () => {
  assert.deepEqual(roundTrip(organizationData), organizationData);
  assert.ok(JSON.stringify(organizationData).length > 0);
});

test("every service JSON-LD survives serialization without losing data", () => {
  for (const service of services) {
    const data = serviceData(service);
    assert.deepEqual(roundTrip(data), data, service.slug);
  }
});

test("the organization matches the company data of the site", () => {
  const node = organization();
  assert.equal(node.name, company.name);
  assert.equal(node.legalName, company.legalName);
  assert.equal(node.taxID, company.taxId);
  assert.equal(node.url, company.url);
  assert.equal(node.email, company.email);
  assert.equal(node.foundingDate, company.foundingDate);
});

test("the head office is Porriño and the organization's address is that office", () => {
  assert.equal(headOffice.id, "porrino");
  assert.equal(headOffice.role, "Sede central");
  const node = organization();
  assert.equal(node.telephone, headOffice.phone);
  assert.deepEqual(address(node), {
    "@type": "PostalAddress",
    streetAddress: headOffice.street,
    postalCode: headOffice.postalCode,
    addressLocality: "Porriño",
    addressRegion: "Pontevedra",
    addressCountry: "ES",
  });
});

test("the founders listed are the partners of the site", () => {
  assert.deepEqual(
    (organization().founder as Node[]).map(({ name }) => name),
    partners.map(({ name }) => name),
  );
});

test("each office is an AccountingService linked to the organization, Vigo being a branch", () => {
  const organizationId = organization()["@id"];
  const accountingServices = graphOf(organizationData).filter(
    (item) => item["@type"] === "AccountingService",
  );
  assert.equal(accountingServices.length, offices.length);
  const vigo = offices.find(({ role }) => role === "Delegación");
  assert.equal(vigo?.locality, "Vigo");
  for (const office of offices) {
    const node = accountingServices.find(
      ({ name }) => name === `${company.name} ${office.name}`,
    );
    assert.ok(node !== undefined, office.name);
    assert.equal(node["@id"], `${company.url}/#${office.id}`);
    assert.deepEqual(node.parentOrganization, { "@id": organizationId });
    assert.equal(node.telephone, office.phone);
    assert.equal(address(node).addressLocality, office.locality);
  }
});

test("each service JSON-LD names its provider, its URL and the breadcrumb", () => {
  const organizationId = organization()["@id"];
  for (const service of services) {
    const [serviceNode, breadcrumb] = graphOf(serviceData(service));
    const url = `${company.url}/servicios/${service.slug}`;
    assert.equal(serviceNode?.["@type"], "Service");
    assert.equal(serviceNode?.name, service.title);
    assert.equal(serviceNode?.url, url);
    assert.deepEqual(serviceNode?.provider, { "@id": organizationId });
    assert.deepEqual(breadcrumb?.itemListElement, [
      { "@type": "ListItem", position: 1, name: "Servicios", item: `${company.url}/servicios` },
      { "@type": "ListItem", position: 2, name: service.name, item: url },
    ]);
  }
});

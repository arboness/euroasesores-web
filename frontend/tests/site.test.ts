import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

import nextConfig from "../next.config.ts";
import sitemap from "../src/app/sitemap.ts";
import { findService, services, serviceUrl } from "../src/lib/services.ts";
import { company } from "../src/lib/site.ts";
import { organizationData } from "../src/lib/structured-data.ts";

const sitemapPaths = sitemap().map(({ url }) => url.replace(company.url, "") || "/");

async function rewriteSources(): Promise<readonly string[]> {
  const rewrites = await nextConfig.rewrites?.();
  assert.ok(Array.isArray(rewrites));
  return rewrites.map(({ source }) => source);
}

// Resolves the ":slug" parameter, the only one used in the configuration.
function matches(source: string, path: string): boolean {
  return new RegExp(`^${source.replace(":slug", "[^/]+")}$`).test(path);
}

test("every sitemap URL is a public URL", async () => {
  const sources = await rewriteSources();
  for (const path of sitemapPaths) {
    assert.ok(path === "/" || sources.some((source) => matches(source, path)), path);
  }
});

test("the sitemap includes every service", () => {
  for (const service of services) {
    assert.ok(sitemapPaths.includes(serviceUrl(service)), service.slug);
  }
});

test("service slugs are unique and an unknown one is not found", () => {
  assert.equal(new Set(services.map(({ slug }) => slug)).size, services.length);
  assert.equal(findService("fiscal")?.name, "Fiscal");
  assert.equal(findService("unknown"), undefined);
});

test("every page of the previous website redirects permanently to a sitemap URL", async () => {
  const redirects = (await nextConfig.redirects?.()) ?? [];
  const legacy = redirects.filter(({ source }) => source.endsWith(".htm"));
  assert.equal(legacy.length, 20);
  for (const redirect of legacy) {
    assert.ok(sitemapPaths.includes(redirect.destination), redirect.source);
    assert.ok("permanent" in redirect && redirect.permanent, redirect.source);
  }
});

test("the organization logo is an absolute URL to a public file", () => {
  const organization = organizationData["@graph"].find((item) => "logo" in item);
  assert.ok(organization !== undefined && "logo" in organization);
  const { origin, pathname } = new URL(organization.logo);
  assert.equal(origin, company.url);
  assert.ok(existsSync(new URL(`../public${pathname}`, import.meta.url)), pathname);
});

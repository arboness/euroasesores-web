import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

import nextConfig from "../next.config.ts";
import { services } from "../src/lib/services.ts";

type Rule = Readonly<{ source: string; destination: string }>;

// Each `permanent` redirect is checked in the test that loads it.
async function loadRedirects(): Promise<Rule[]> {
  const redirects = (await nextConfig.redirects?.()) ?? [];
  return redirects.map(({ source, destination }) => ({ source, destination }));
}

async function loadRewrites(): Promise<Rule[]> {
  const rewrites = await nextConfig.rewrites?.();
  assert.ok(Array.isArray(rewrites));
  return rewrites.map(({ source, destination }) => ({ source, destination }));
}

// Same matching as Next.js for the only dynamic segment used: ":slug".
function matchingRule(
  rules: readonly Rule[],
  path: string,
): { rule: Rule; slug: string } | undefined {
  for (const rule of rules) {
    const pattern = rule.source.replaceAll(".", "\\.").replace(":slug", "([^/]+)");
    const match = new RegExp(`^${pattern}$`).exec(path);
    if (match !== null) {
      return { rule, slug: match[1] ?? "" };
    }
  }
  return undefined;
}

function redirectTarget(redirects: readonly Rule[], path: string): string | undefined {
  const found = matchingRule(redirects, path);
  return found?.rule.destination.replace(":slug", found.slug);
}

// True when the public path is the home page or a rewrite to a folder with a page.tsx.
function servesPage(rewrites: readonly Rule[], path: string): boolean {
  if (path === "/") return existsSync(new URL("../src/app/page.tsx", import.meta.url));
  const found = matchingRule(rewrites, path);
  if (found === undefined) return false;
  const folder = found.rule.destination.replace(":slug", "[slug]");
  return existsSync(new URL(`../src/app${folder}/page.tsx`, import.meta.url));
}

const spanishPages = [
  "/empresa",
  "/servicios",
  ...services.map(({ slug }) => `/servicios/${slug}`),
  "/contacto",
  "/aviso-legal",
  "/privacidad",
];

const englishFolders: readonly [string, string][] = [
  ["/company", "/empresa"],
  ["/services", "/servicios"],
  ["/contact", "/contacto"],
  ["/legal-notice", "/aviso-legal"],
  ["/privacy", "/privacidad"],
  ...services.map(({ slug }): [string, string] => [
    `/services/${slug}`,
    `/servicios/${slug}`,
  ]),
];

const legacyPages: readonly [string, string][] = [
  ["/index.htm", "/"],
  ["/empresa.htm", "/empresa"],
  ["/equipo.htm", "/empresa"],
  ["/socios.htm", "/empresa"],
  ["/locales.htm", "/empresa"],
  ["/actividades.htm", "/empresa"],
  ["/servicios.htm", "/servicios"],
  ["/contabilidad.htm", "/servicios/contabilidad"],
  ["/fiscal.htm", "/servicios/fiscal"],
  ["/laboral.htm", "/servicios/laboral"],
  ["/mercantil.htm", "/servicios/mercantil"],
  ["/juridico.htm", "/servicios/juridico"],
  ["/financiero.htm", "/servicios/financiero"],
  ["/subvenciones.htm", "/servicios/subvenciones"],
  ["/rrhh.htm", "/servicios/recursos-humanos"],
  ["/contactar.htm", "/contacto"],
  ["/consultas.htm", "/contacto"],
  ["/correo.htm", "/contacto"],
  ["/legal.htm", "/aviso-legal"],
  ["/privacidad.htm", "/privacidad"],
];

test("every English folder redirects to its Spanish URL", async () => {
  const redirects = await loadRedirects();
  for (const [folder, url] of englishFolders) {
    assert.equal(redirectTarget(redirects, folder), url, folder);
  }
});

test("every Spanish URL is served by a rewrite to an existing page", async () => {
  const rewrites = await loadRewrites();
  for (const url of spanishPages) {
    assert.ok(servesPage(rewrites, url), url);
  }
});

test("Spanish URLs are not redirected, so they are not served twice", async () => {
  const redirects = await loadRedirects();
  for (const url of spanishPages) {
    assert.equal(redirectTarget(redirects, url), undefined, url);
  }
});

test("redirects are permanent and never chain or loop", async () => {
  const configured = (await nextConfig.redirects?.()) ?? [];
  const redirects = await loadRedirects();
  assert.ok(configured.length > 0);
  for (const redirect of configured) {
    assert.ok("permanent" in redirect && redirect.permanent, redirect.source);
    // A concrete path, so that the ":slug" routes are followed too.
    const path = redirect.source.replace(":slug", "fiscal");
    const target = redirectTarget(redirects, path);
    assert.ok(target !== undefined && target !== path, path);
    assert.equal(redirectTarget(redirects, target), undefined, `chain from ${path}`);
  }
});

test("the previous website has 20 pages, each redirected to the right current page", async () => {
  const redirects = await loadRedirects();
  const rewrites = await loadRewrites();
  assert.equal(legacyPages.length, 20);
  for (const [legacy, url] of legacyPages) {
    assert.equal(redirectTarget(redirects, legacy), url, legacy);
    assert.equal(redirectTarget(redirects, url), undefined, `chain from ${legacy}`);
    assert.ok(servesPage(rewrites, url), `${legacy} leads to a missing page`);
  }
});

test("next dev does not log the arguments of the contact form", () => {
  const { logging } = nextConfig;
  assert.equal(typeof logging === "object" && logging.serverFunctions, false);
});

test("a path outside the routes is neither redirected nor served", async () => {
  const redirects = await loadRedirects();
  const rewrites = await loadRewrites();
  for (const path of ["/servicios/fiscal/extra", "/empresa.html", "/rrhh", "/services.htm"]) {
    assert.equal(redirectTarget(redirects, path), undefined, path);
    assert.equal(servesPage(rewrites, path), false, path);
  }
});

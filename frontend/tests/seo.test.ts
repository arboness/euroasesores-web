import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { register } from "node:module";
import { test } from "node:test";

import nextConfig from "../next.config.ts";
import sitemap from "../src/app/sitemap.ts";
import { services, serviceUrl } from "../src/lib/services.ts";
import { company } from "../src/lib/site.ts";

// The "@/" alias is needed by robots.ts and metadata.ts, so they are imported after it.
register("./alias-hooks.mjs", import.meta.url);
const { default: robots } = await import("../src/app/robots.ts");
const { pageMetadata } = await import("../src/lib/metadata.ts");

const englishFolders = ["company", "services", "contact", "legal-notice", "privacy"];

// Public paths of every page.tsx: the dynamic route expands to each service.
async function publicPagePaths(): Promise<string[]> {
  const rewrites = await nextConfig.rewrites?.();
  assert.ok(Array.isArray(rewrites));
  const appFolders = readdirSync(new URL("../src/app/", import.meta.url), { recursive: true })
    .map(String)
    .filter((file) => /(^|[\\/])page\.tsx$/.test(file))
    .map((file) => file.split(/[\\/]/).slice(0, -1).join("/"));

  return appFolders.flatMap((folder) => {
    if (folder === "") return ["/"];
    const destination = `/${folder.replace("[slug]", ":slug")}`;
    const rewrite = rewrites.find((item) => item.destination === destination);
    assert.ok(rewrite, `no Spanish URL for the folder ${folder}`);
    if (!rewrite.source.includes(":slug")) return [rewrite.source];
    return services.map(({ slug }) => rewrite.source.replace(":slug", slug));
  });
}

function sitemapPaths(): string[] {
  return sitemap().map(({ url }) => url.replace(company.url, "") || "/");
}

test("the sitemap lists every public page exactly once and nothing else", async () => {
  const paths = sitemapPaths();
  assert.equal(new Set(paths).size, paths.length, "duplicated URL");
  assert.deepEqual([...paths].sort(), (await publicPagePaths()).sort());
});

test("every sitemap URL uses the production origin and Spanish paths", () => {
  assert.equal(company.url, "https://www.euroasesores.net");
  for (const { url } of sitemap()) {
    assert.ok(url.startsWith(`${company.url}/`) || url === company.url, url);
    const segments = new URL(url).pathname.split("/");
    for (const folder of englishFolders) {
      assert.ok(!segments.includes(folder), url);
    }
  }
});

test("robots allows every page and points to the sitemap", () => {
  const result = robots();
  assert.equal(result.sitemap, `${company.url}/sitemap.xml`);
  assert.ok(existsSync(new URL("../src/app/sitemap.ts", import.meta.url)));
  for (const rule of [result.rules].flat()) {
    assert.deepEqual([rule.disallow ?? []].flat(), []);
    assert.ok([rule.allow ?? []].flat().includes("/"));
  }
});

test("canonical and Open Graph URLs are the Spanish path of the page", () => {
  for (const path of sitemapPaths()) {
    const metadata = pageMetadata({ title: "Título", description: "Descripción", path });
    assert.equal(metadata.alternates?.canonical, path);
    assert.equal(metadata.openGraph?.url, path);
    assert.ok(!path.split("/").some((segment) => englishFolders.includes(segment)), path);
  }
});

test("every service has a non-empty title and description in its metadata", () => {
  for (const service of services) {
    const metadata = pageMetadata({
      title: service.title,
      description: service.metaDescription,
      path: serviceUrl(service),
    });
    assert.ok(typeof metadata.title === "string" && metadata.title.trim() !== "");
    assert.ok(typeof metadata.description === "string" && metadata.description.trim() !== "");
    assert.equal(metadata.openGraph?.title, service.title);
    assert.equal(metadata.openGraph?.description, service.metaDescription);
  }
});

test("Open Graph metadata names the company, Spanish locale and an existing image", () => {
  const metadata = pageMetadata({ title: "Contacto", description: "Descripción", path: "/contacto" });
  assert.equal(metadata.openGraph?.siteName, company.name);
  assert.equal(metadata.openGraph?.locale, "es_ES");
  assert.equal((metadata.openGraph as { type?: unknown } | undefined)?.type, "website");
  const images = [metadata.openGraph?.images ?? []].flat();
  assert.ok(images.length > 0);
  for (const image of images) {
    const { url } = image as { url: string };
    assert.ok(existsSync(new URL(`../public${url}`, import.meta.url)), url);
  }
});

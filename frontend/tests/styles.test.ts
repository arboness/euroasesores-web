import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const sourceFolder = new URL("../src/", import.meta.url);
const files = readdirSync(sourceFolder, { recursive: true }).map((file) =>
  String(file).replaceAll("\\", "/"),
);

test("every class used from a CSS module exists in it", () => {
  for (const file of files.filter((name) => name.endsWith(".tsx"))) {
    const url = new URL(file, sourceFolder);
    const source = readFileSync(url, "utf8");
    const module = /import styles from "(.+\.module\.css)"/.exec(source)?.[1];
    if (module === undefined) continue;
    const css = readFileSync(new URL(module, url), "utf8");
    for (const [, name] of source.matchAll(/\bstyles\.(\w+)/g)) {
      assert.match(css, new RegExp(`\\.${name}\\b`), `${file}: ${name}`);
    }
  }
});

test("the contact form does not cut long texts: maxLength counts emojis twice", () => {
  const form = readFileSync(new URL("app/contact/contact-form.tsx", sourceFolder), "utf8");
  assert.doesNotMatch(form, /maxLength/);
});

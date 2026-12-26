import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { photos, photoSrcSet, photoUrl } from "../src/lib/photos.ts";

const publicFolder = new URL("../public/", import.meta.url);

test("every width of every photo has its file, none larger than the original", () => {
  for (const photo of Object.values(photos)) {
    for (const width of photo.widths) {
      assert.ok(width <= photo.width, photo.name);
      assert.ok(existsSync(new URL(`.${photoUrl(photo, width)}`, publicFolder)), photo.name);
    }
  }
});

test("the only published photo of the partners is the blurred background", () => {
  const files = readdirSync(publicFolder, { recursive: true }).map(String);
  assert.deepEqual(
    files.filter((file) => /socios/i.test(file)).map((file) => file.split(/[\\/]/).at(-1)),
    ["socios-fondo.webp"],
  );
});

const photoFolder = new URL("../src/", import.meta.url);

// Reads the size from the header of a WebP file: lossy (VP8), lossless (VP8L) or extended (VP8X).
function webpSize(file: URL): { isWebp: boolean; width: number; height: number } {
  const bytes = readFileSync(file);
  const isWebp = bytes.subarray(0, 4).toString("latin1") === "RIFF" && bytes.subarray(8, 12).toString("latin1") === "WEBP";
  const chunk = bytes.subarray(12, 16).toString("latin1");
  if (chunk === "VP8 ") {
    return { isWebp, width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
  }
  if (chunk === "VP8L") {
    const bits = bytes.readUInt32LE(21);
    return { isWebp, width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return { isWebp, width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 };
}

function sourceFiles(folder: URL): URL[] {
  return readdirSync(folder, { recursive: true })
    .map(String)
    .filter((file) => /\.(tsx?|css)$/.test(file))
    .map((file) => new URL(file, folder));
}

test("every srcset entry is a WebP whose real width matches its w descriptor and whose ratio matches the photo", () => {
  for (const photo of Object.values(photos)) {
    for (const entry of photoSrcSet(photo).split(", ")) {
      const [url, descriptor] = entry.split(" ");
      assert.ok(url !== undefined && descriptor !== undefined, entry);
      const size = webpSize(new URL(`.${url}`, publicFolder));
      assert.equal(size.isWebp, true, url);
      assert.equal(`${size.width}w`, descriptor, url);
      // Same proportion as the width and height declared in the component, within the pixel
      // that rounding adds (1080 wide is 607.5 high, stored as 608).
      assert.ok(Math.abs(size.height - (photo.height * size.width) / photo.width) <= 1, url);
    }
  }
});

test("the srcset declares each copy once, in ascending order, and its fallback is the widest copy", () => {
  for (const photo of Object.values(photos)) {
    assert.deepEqual([...photo.widths].sort((a, b) => a - b), [...photo.widths], photo.name);
    assert.equal(new Set(photo.widths).size, photo.widths.length, photo.name);
    assert.equal(photo.widths.at(-1), photo.width, photo.name);
    assert.equal(photoUrl(photo, photo.width), `/images/${photo.name}-${photo.width}.webp`);
  }
});

test("every published image file is a WebP", () => {
  for (const file of readdirSync(new URL("images/", publicFolder))) {
    assert.equal(webpSize(new URL(`images/${file}`, publicFolder)).isWebp, true, file);
  }
});

test("each photo has a non-empty alt text that is not just its file name", () => {
  for (const photo of Object.values(photos)) {
    assert.ok(photo.alt.trim().length > 0, photo.name);
    assert.notEqual(photo.alt.trim(), photo.name, photo.name);
  }
});

test("each photo is placed in the website only once", () => {
  const files = sourceFiles(photoFolder).map((file) => readFileSync(file, "utf8"));
  for (const key of Object.keys(photos)) {
    const uses = files.reduce((total, text) => total + text.split(`photo="${key}"`).length - 1, 0);
    assert.equal(uses, 1, key);
  }
  const partners = files.reduce((total, text) => total + text.split("/images/socios-fondo.webp").length - 1, 0);
  assert.equal(partners, 1);
});

test("the partners photo is the blurred copy, and no file or reference to the original exists", () => {
  assert.equal(existsSync(new URL("images/socios-fondo.webp", publicFolder)), true);
  assert.equal(existsSync(new URL("socios.webp", publicFolder)), false);
  assert.equal(existsSync(new URL("images/socios.webp", publicFolder)), false);
  for (const file of sourceFiles(photoFolder)) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /socios(?!-fondo)[\w-]*\.(webp|jpe?g|png|avif|gif)/i, file.pathname);
  }
});

// Generates the WebP copies served by the website from the originals in /imagenes, which
// are only read. Run from any folder: node frontend/scripts/generate-images.mjs
// `sharp` is not a dependency of the project: it comes with Next.js.
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const sourceFolder = new URL("../../imagenes/", import.meta.url);
const outputFolder = new URL("../public/images/", import.meta.url);

// The widths match `src/lib/photos.ts`. None is larger than its original (1344 px).
const photoWidths = [480, 768, 1080, 1344];
const photos = [
  { source: "oficina-reuniones.webp", name: "meeting-room" },
  { source: "61319760-0715-47f8-9e80-469e79bd8fbb.webp", name: "private-office" },
];

// The faces of the partners must not be recognisable, so the blur and the veil are part of
// the pixels. Blurring a base three times smaller makes the 6 px act as 18 px on the original.
const partners = {
  source: "socios.webp",
  name: "socios-fondo",
  baseWidth: 416,
  blur: 6,
  veil: 0.8,
  output: { width: 1248, height: 832 },
};

const pathOf = (folder, file) => fileURLToPath(new URL(file, folder));

function report(name, { width, height, size }) {
  console.log(`${name}.webp ${width}x${height} ${(size / 1024).toFixed(1)} KB`);
}

async function generatePhoto({ source, name }) {
  for (const width of photoWidths) {
    const file = `${name}-${width}`;
    const info = await sharp(pathOf(sourceFolder, source))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 78, effort: 6 })
      .toFile(pathOf(outputFolder, `${file}.webp`));
    report(file, info);
  }
}

async function generatePartnersBackground() {
  const { source, name, baseWidth, blur, veil, output } = partners;
  const blurred = await sharp(pathOf(sourceFolder, source))
    .resize({ width: baseWidth })
    .blur(blur)
    .png()
    .toBuffer();
  const info = await sharp(blurred)
    .resize({ ...output, fit: "fill", kernel: "cubic" })
    // White veil: every channel keeps (1 - veil) of its value.
    .linear(1 - veil, 255 * veil)
    .webp({ quality: 90, effort: 6 })
    .toFile(pathOf(outputFolder, `${name}.webp`));
  report(name, info);
}

await mkdir(outputFolder, { recursive: true });
for (const photo of photos) await generatePhoto(photo);
await generatePartnersBackground();

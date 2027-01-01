// Writes the logo files from Doodlino's drawing (the same shapes the React component uses):
//   public/favicon.svg, public/favicon.ico, public/apple-touch-icon.png, public/brand/share.png
// Run: node scripts/build-brand.mjs
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { doodlinoSvg, faceSvg } from "../src/components/doodlino/shapes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = (/** @type {string} */ p) => path.join(root, "public", p);

const INK = "#0d0d0d";
const PAPER = "#ece8e4";
const WHITE = "#ffffff";
const DARK = "#161310";
const LIGHT_INK = "#ece8e4";
const MAIN = "#e43d12";
const PINK = "#ffa2b6";
const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";

/** @param {string} svg @param {number} [density] */
const png = (svg, density = 72) => sharp(Buffer.from(svg), { density }).png({ compressionLevel: 9 }).toBuffer();

// --- favicon.svg: black scribble with white eyes; flips in dark mode --------
const faviconSvg = faceSvg({
  size: 64,
  css: true,
  head:
    `<style>.i{stroke:${INK}}.I{fill:${INK}}.e{stroke:${WHITE}}.E{fill:${WHITE}}` +
    `@media (prefers-color-scheme:dark){.i{stroke:${LIGHT_INK}}.I{fill:${LIGHT_INK}}.e{stroke:${DARK}}.E{fill:${DARK}}}</style>`,
});

// --- favicon.ico: one 32x32 PNG inside a hand-made ICO wrapper --------------
const icoPng = await sharp(Buffer.from(faceSvg({ size: 256 })))
  .resize(32, 32)
  .png({ compressionLevel: 9 })
  .toBuffer();
const iconDir = Buffer.alloc(6);
iconDir.writeUInt16LE(0, 0); // reserved
iconDir.writeUInt16LE(1, 2); // type 1 = icon
iconDir.writeUInt16LE(1, 4); // one picture
const iconEntry = Buffer.alloc(16);
iconEntry.writeUInt8(32, 0); // width
iconEntry.writeUInt8(32, 1); // height
iconEntry.writeUInt8(0, 2); // no palette
iconEntry.writeUInt8(0, 3); // reserved
iconEntry.writeUInt16LE(1, 4); // colour planes
iconEntry.writeUInt16LE(32, 6); // bits per pixel
iconEntry.writeUInt32LE(icoPng.length, 8); // size of the PNG
iconEntry.writeUInt32LE(6 + 16, 12); // where the PNG starts
const ico = Buffer.concat([iconDir, iconEntry, icoPng]);

// --- apple-touch-icon.png: face on white with padding -----------------------
const touchSvg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><rect width="180" height="180" fill="${PAPER}"/>` +
  faceSvg({ size: 136, x: 22, y: 22 }) +
  `</svg>`;

// --- share.png: 1200x630 ----------------------------------------------------
const label = "Free React components";
const labelW = 344;
const shareSvg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">` +
  `<rect width="1200" height="630" fill="${PAPER}"/>` +
  doodlinoSvg({ pose: "hello", size: 500, x: 40, y: 72 }) +
  `<g font-family="${FONT}">` +
  `<text x="556" y="282" font-size="146" font-weight="800" letter-spacing="-7" fill="${MAIN}">Doodlino</text>` +
  `<text x="562" y="362" font-size="50" font-weight="700" letter-spacing="-1.5" fill="${INK}">The cure for AI slop.</text>` +
  `<rect x="562" y="416" width="${labelW}" height="60" rx="30" fill="${PINK}"/>` +
  `<text x="${562 + labelW / 2}" y="456" font-size="28" font-weight="700" letter-spacing="-0.5" text-anchor="middle" fill="${INK}">${label}</text>` +
  `</g></svg>`;

await mkdir(pub("brand"), { recursive: true });
await writeFile(pub("favicon.svg"), faviconSvg + "\n");
await writeFile(pub("favicon.ico"), ico);
await writeFile(pub("apple-touch-icon.png"), await png(touchSvg));
await writeFile(pub("brand/share.png"), await png(shareSvg));

console.log("brand: wrote favicon.svg, favicon.ico, apple-touch-icon.png, brand/share.png");

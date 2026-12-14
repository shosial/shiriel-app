// Draws every app icon from the brand mark: the "Si" monogram (S = Shiriel, the i with the sparkle =
// the personal AI agent), as a matte relief in cream and black:
//   cream tile -> carved frame -> raised black plate -> "Si" carved into the plate as a cream line.
// One soft light from the top left. Matte, no gloss.
// Writes the PWA icons (public/icons/) and the Expo app icons (mobile/assets/images/).
// Run again after a branding change: npm run icons
// Needs Playwright with Chromium on the machine that runs it (not needed on the server).
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const CREAM = { a: "#F1E9DC", b: "#DFD3C1", hi: "#FFFCF6", sh: "#A8977F", floor: "#D9CCB8" };
const PLATE = { a: "#2E2925", b: "#171412" };
const CARVE = { hi: "#5A5149", sh: "#000000", floor: "#E9DFCF" }; // the line carved into the black plate

const S = "M60 33 C56 26 42 25 38.5 33 C35 41 46 45 51 47.5 C58 51 63 55 60 63 C57 71 42 72 36.5 65";
const sparkle = (cx, cy, r) => {
  const k = r * 0.2;
  return `M${cx} ${cy - r} C${cx + k} ${cy - k} ${cx + k} ${cy - k} ${cx + r} ${cy} C${cx + k} ${cy + k} ${cx + k} ${cy + k} ${cx} ${cy + r} C${cx - k} ${cy + k} ${cx - k} ${cy + k} ${cx - r} ${cy} C${cx - k} ${cy - k} ${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
};
const monogram = (w, col, dx = 0, dy = 0) => `<g transform="translate(${dx} ${dy})" stroke="${col}" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="${S}" stroke-width="${w}"/><path d="M70 49 V64" stroke-width="${w}"/><path d="${sparkle(70, 35.5, 6)}" stroke-width="${w * 0.8}"/></g>`;
const frame = (w, col, dx = 0, dy = 0) => `<rect x="${13.5 + dx}" y="${13.5 + dy}" width="73" height="73" rx="18" fill="none" stroke="${col}" stroke-width="${w}"/>`;

// A groove of width w: dark wall on the top left, light wall on the bottom right, flat floor.
const carve = (id, shape, w, c) => `<mask id="m${id}" maskUnits="userSpaceOnUse"><rect width="100" height="100" fill="#000"/>${shape(w, "#fff")}</mask>
  <g mask="url(#m${id})"><rect width="100" height="100" fill="${c.hi}"/><g filter="url(#soft)">${shape(w, c.sh, -0.7, -0.7)}${shape(Math.max(w - 1.6, 0.4), c.floor, 0.2, 0.2)}</g></g>`;

const defs = `<defs>
  <linearGradient id="tile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CREAM.a}"/><stop offset="1" stop-color="${CREAM.b}"/></linearGradient>
  <linearGradient id="plate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${PLATE.a}"/><stop offset="1" stop-color="${PLATE.b}"/></linearGradient>
  <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CREAM.hi}"/><stop offset=".5" stop-color="${CREAM.hi}" stop-opacity="0"/><stop offset="1" stop-color="${CREAM.sh}"/></linearGradient>
  <linearGradient id="plateEdge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CARVE.hi}"/><stop offset=".5" stop-color="${CARVE.hi}" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient>
  <filter id="soft"><feGaussianBlur stdDeviation="0.25"/></filter>
  <filter id="drop" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1" dy="1.4" stdDeviation="1.4" flood-color="#7A6750" flood-opacity=".45"/></filter>
</defs>`;

const tile = `<rect width="100" height="100" fill="url(#tile)"/>`;
const tileEdge = `<rect x="0.6" y="0.6" width="98.8" height="98.8" rx="22" fill="none" stroke="url(#edge)" stroke-width="1.2"/>`;
// the black plate, with a shape carved into it (or none)
const plateWith = shape => `<rect x="20" y="20" width="60" height="60" rx="13.5" fill="url(#plate)" filter="url(#drop)"/>
  <rect x="20.3" y="20.3" width="59.4" height="59.4" rx="13.2" fill="none" stroke="url(#plateEdge)" stroke-width=".7"/>
  ${shape ? `<g transform="translate(50 50) scale(1.02) translate(-52 -49)">${carve("s", shape, 4.2, CARVE)}</g>` : ""}`;
const plate = plateWith(monogram);
// the monogram without the sparkle (for the opening animation: the letters first, then the sparkle)
const letters = (w, col, dx = 0, dy = 0) => `<g transform="translate(${dx} ${dy})" stroke="${col}" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="${S}" stroke-width="${w}"/><path d="M70 49 V64" stroke-width="${w}"/></g>`;

const scaled = (scale, body) => `<g transform="translate(50 50) scale(${scale}) translate(-50 -50)">${body}</g>`;
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">${defs}${body}</svg>`;

const full = svg(tile + tileEdge + carve("f", frame, 2.4, CREAM) + plate);
// Android adaptive icons and maskable icons are cropped to the middle ~66%: keep the plate inside it
const maskable = svg(tile + scaled(0.8, carve("f", frame, 2.4, CREAM) + plate));
const plateOnly = scale => svg(scaled(scale, plate));

const out = [
  // PWA (public/)
  ["public/icons/icon-192.png", 192, full],
  ["public/icons/icon-512.png", 512, full],
  ["public/icons/icon-maskable-512.png", 512, maskable],
  ["public/icons/apple-touch-icon.png", 180, full],
  // Expo app (mobile/)
  ["mobile/assets/images/icon.png", 1024, full],
  ["mobile/assets/images/favicon.png", 48, full],
  ["mobile/assets/images/android-icon-background.png", 1024, svg(tile)],
  ["mobile/assets/images/android-icon-foreground.png", 1024, plateOnly(1), true],
  ["mobile/assets/images/splash-icon.png", 1024, plateOnly(1.4), true],
  // the opening animation (mobile/src/components/intro.tsx): plate, plate + letters, plate + letters + sparkle
  ["mobile/assets/brand/intro-plate.png", 480, svg(scaled(1.4, plateWith(""))), true],
  ["mobile/assets/brand/intro-letters.png", 480, svg(scaled(1.4, plateWith(letters))), true],
  ["mobile/assets/brand/intro-full.png", 480, svg(scaled(1.4, plate)), true],
];

const browser = await chromium.launch();
const page = await browser.newPage();
// ONLY=intro draws just the files whose name has that word
for (const [file, size, body, transparent] of out.filter(o => !process.env.ONLY || o[0].includes(process.env.ONLY))) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px;background:transparent">${body}</body></html>`);
  await page.screenshot({ path: path.join(root, file), omitBackground: Boolean(transparent) });
  console.log("  ✓", file);
}
await browser.close();

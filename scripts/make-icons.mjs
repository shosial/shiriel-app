// Draws every app icon from the brand mark: the "Si" monogram, embossed tone on tone in cream,
// with a terracotta sparkle. S is Shiriel, the i with the sparkle is the personal AI agent.
// Writes the PWA icons (public/icons/) and the Expo app icons (mobile/assets/images/).
// Run again after a branding change: npm run icons
// Needs Playwright with Chromium on the machine that runs it (not needed on the server).
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const BRAND = { background: "#EAE1D3", letters: "#F1EADF", sparkle: "#B8643F" };
const HI = "#FFFDF8";
const SH = "#9C8770";

const defs = `<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6F0E6"/><stop offset="1" stop-color="#E4D9C8"/></linearGradient>
  <filter id="up" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="-0.8" dy="-0.8" stdDeviation="0.6" flood-color="${HI}" flood-opacity="1"/>
    <feDropShadow dx="1.2" dy="1.6" stdDeviation="1.1" flood-color="${SH}" flood-opacity=".55"/>
  </filter>
  <filter id="in" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0.8" dy="0.8" stdDeviation="0.5" flood-color="${HI}" flood-opacity="1"/>
    <feDropShadow dx="-0.7" dy="-0.9" stdDeviation="0.6" flood-color="${SH}" flood-opacity=".5"/>
  </filter>
</defs>`;

const sparkle = (cx, cy, r) => {
  const k = r * 0.18;
  return `<path fill="${BRAND.sparkle}" d="M${cx} ${cy - r} C${cx + k} ${cy - k} ${cx + k} ${cy - k} ${cx + r} ${cy} C${cx + k} ${cy + k} ${cx + k} ${cy + k} ${cx} ${cy + r} C${cx - k} ${cy + k} ${cx - k} ${cy + k} ${cx - r} ${cy} C${cx - k} ${cy - k} ${cx - k} ${cy - k} ${cx} ${cy - r} Z"/>`;
};

// the monogram in a 100x100 box; scale < 1 shrinks it around the centre (safe zones)
const monogram = scale => `<g transform="translate(50 50) scale(${scale}) translate(-50 -50)" filter="url(#up)">
  <path d="M62 31 C57 23 40 22 36 32 C32 42 46 46 52 49 C60 53 66 58 62 67 C58 77 40 78 33 69" fill="none" stroke="${BRAND.letters}" stroke-width="9" stroke-linecap="round"/>
  <path d="M74 48 V70" stroke="${BRAND.letters}" stroke-width="9" stroke-linecap="round"/>
  ${sparkle(74, 32, 7.5)}
</g>`;

const background = `<rect width="100" height="100" fill="url(#bg)"/>`;
const frame = scale => `<g transform="translate(50 50) scale(${scale}) translate(-50 -50)"><rect x="9" y="9" width="82" height="82" rx="20" fill="none" stroke="#EFE7DA" stroke-width="1.6" filter="url(#in)"/></g>`;

const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">${defs}${body}</svg>`;
const full = scale => svg(background + frame(scale) + monogram(scale));

const out = [
  // PWA (public/)
  ["public/icons/icon-192.png", 192, full(1)],
  ["public/icons/icon-512.png", 512, full(1)],
  ["public/icons/icon-maskable-512.png", 512, full(0.8)], // Android crops maskable icons to a circle
  ["public/icons/apple-touch-icon.png", 180, full(1)],
  // Expo app (mobile/)
  ["mobile/assets/images/icon.png", 1024, full(1)],
  ["mobile/assets/images/favicon.png", 48, full(1)],
  ["mobile/assets/images/android-icon-background.png", 1024, svg(background)],
  ["mobile/assets/images/android-icon-foreground.png", 1024, svg(monogram(0.62)), true], // keep inside the 66% safe zone
  ["mobile/assets/images/splash-icon.png", 1024, svg(monogram(1)), true],
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [file, size, body, transparent] of out) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px;background:transparent">${body}</body></html>`);
  await page.screenshot({ path: path.join(root, file), omitBackground: Boolean(transparent) });
  console.log("  ✓", file);
}
await browser.close();

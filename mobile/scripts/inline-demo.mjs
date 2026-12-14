// Builds the clickable demo as ONE html file (for the Claude artifact link), from the web export:
//   npx expo export -p web --output-dir dist && node scripts/inline-demo.mjs dist demo.html
// Every "/assets/..." path in the bundle becomes a data: URI, and the JS is put inline.
// With --media <dir>, the lesson videos and audio are NOT inlined (40+ lessons are far over the 16 MiB page limit):
// they are copied to <dir>/media/ and the page loads them by relative path, so the artifact is published from files
// (index.html + media/*).
//   node scripts/inline-demo.mjs dist demo/index.html --media demo
import fs from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const mi = argv.indexOf("--media");
const mediaDir = mi >= 0 ? argv.splice(mi, 2)[1] : null;
const [dist = "dist", out = "demo.html"] = argv;
const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const src = html.match(/<script src="([^"]+)"/)?.[1];
if (!src) throw new Error("no script in index.html");
let js = fs.readFileSync(path.join(dist, src), "utf8");

const mime = { ".png": "image/png", ".jpg": "image/jpeg", ".ttf": "font/ttf", ".otf": "font/otf", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".m4a": "audio/mp4" };
js = js.replace(/"(\/assets\/[^"]+)"/g, (all, p) => {
  const file = path.join(dist, decodeURIComponent(p));
  if (!fs.existsSync(file)) return all;
  const ext = path.extname(file).toLowerCase();
  if (mediaDir && (ext === ".mp4" || ext === ".mp3")) {
    // assets/lessons/<id>/video.<hash>.mp4 -> media/<id>-video.mp4
    const m = p.match(/lessons\/([^/]+)\/(video|audio)/);
    const name = m ? `${m[1]}-${m[2]}${ext}` : path.basename(file);
    fs.mkdirSync(path.join(mediaDir, "media"), { recursive: true });
    fs.copyFileSync(file, path.join(mediaDir, "media", name));
    // resolved against the page's first address, before the router changes the path (/lesson/...)
    return `(window.__media+${JSON.stringify(name)})`;
  }
  const type = mime[ext] ?? "application/octet-stream";
  return JSON.stringify(`data:${type};base64,${fs.readFileSync(file).toString("base64")}`);
});
// keep the inline script from closing early
js = js.replace(/<\/script/gi, "<\\/script");

const page = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Si שיווק חכם</title>
<meta name="claude:search" content="דמו לחיץ של אפליקציית למידה וניהול עסק בעברית, מימין לשמאל, בגווני נייר חם, דיו וטרקוטה, בגופן Assistant. כולל פתיחה עם אנימציית לוגו, מסך היום עם הצעד הבא, מפת מסע בשלבים, רצף, ציוני דרך, הכסף שלי, חבילות, תוכן, לידים, שיחות ושיעורים בשלוש צורות, כל אחד עם סרטון שקפים אמיתי, קריינות בעברית וכתוביות.">
<style>
:root { --bg: #f4efe7; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #16130f; color-scheme: dark; } }
:root[data-theme="dark"] { --bg: #16130f; color-scheme: dark; }
html, body { height: 100%; margin: 0; }
body { overflow: hidden; background: var(--bg); }
#root { display: flex; height: 100%; flex: 1; }
</style></head><body><div id="root"></div>
<script>window.__media = new URL("media/", location.href).href;</script>
<script>${js}</script>
</body></html>`;
fs.writeFileSync(out, page);
console.log(`${out}: ${(page.length / 1024 / 1024).toFixed(1)} MB`);

// Turns the app's web export into the clickable demo page (docs/lesson-videos.md).
//   cd mobile && npx expo export -p web --output-dir <dist>
//   node scripts/inline-demo.mjs <dist> <out>/index.html --media <out>
// The page itself carries the JavaScript, fonts and pictures inline, so it is one file. The lesson videos and audio
// are too heavy for that: they are copied to <out>/media/<lessonId>-video.mp4 / -audio.mp3 and the page loads them by
// a path relative to itself (window.__media, captured at load, before the router changes the address).
import fs from "node:fs";
import path from "node:path";

const [dist, outFile, ...rest] = process.argv.slice(2);
const mediaAt = rest[0] === "--media" ? rest[1] : null;
if (!dist || !outFile) throw new Error("usage: inline-demo.mjs <dist> <out.html> [--media <dir>]");

const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const styles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1]);
const types = { ttf: "font/ttf", otf: "font/otf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml", mp3: "audio/mpeg", mp4: "video/mp4", json: "application/json" };

let media = 0, inlined = 0;
const fix = js => js.replace(/"(\/assets\/[^"]+\.(\w+))"/g, (all, url, ext) => {
  const file = path.join(dist, decodeURIComponent(url));
  if (!fs.existsSync(file)) return all;
  const lesson = url.match(/\/assets\/assets\/lessons\/([^/]+)\/(video|audio)\.[0-9a-f]+\.(mp4|mp3)$/);
  if (lesson && mediaAt) {
    const name = `${lesson[1]}-${lesson[2]}.${lesson[3]}`;
    fs.mkdirSync(path.join(mediaAt, "media"), { recursive: true });
    fs.copyFileSync(file, path.join(mediaAt, "media", name));
    media++;
    return `(window.__media+${JSON.stringify(name)})`;
  }
  inlined++;
  return JSON.stringify(`data:${types[ext.toLowerCase()] || "application/octet-stream"};base64,${fs.readFileSync(file).toString("base64")}`);
});

const js = scripts.map(s => fix(fs.readFileSync(path.join(dist, s), "utf8")).replace(/<\/script/gi, "<\\/script")).join("\n");
const css = styles.map(s => fs.readFileSync(path.join(dist, s), "utf8")).join("\n");

const page = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Si שיווק חכם</title>
<meta name="claude:search" content="דמו לחיץ של אפליקציית למידה וניהול עסק בעברית, מימין לשמאל, בגווני נייר חם, דיו וטרקוטה, בגופן Assistant. כולל פתיחה עם אנימציית לוגו, מסך היום עם הצעד הבא, מפת מסע בשלבים, תכנית ליווי, רצף, ציוני דרך, הכסף שלי, חבילות, תוכן, לידים, לקוחות, שיחות, כלים עם Claude ושיעורים בשלוש צורות, כל אחד עם סרטון שקפים אמיתי, קריינות בעברית וכתוביות.">
<style>
:root { --bg: #f4efe7; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #16130f; color-scheme: dark; } }
:root[data-theme="dark"] { --bg: #16130f; color-scheme: dark; }
html, body { height: 100%; margin: 0; }
body { overflow: hidden; background: var(--bg); }
#root { display: flex; height: 100%; flex: 1; }
${css}
</style></head><body><div id="root"></div>
<script>window.__media = new URL("media/", location.href).href;</script>
<script>${js}</script>
</body></html>
`;
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, page);
console.log(`${outFile}: ${(page.length / 1e6).toFixed(1)} MB, ${inlined} files inline, ${media} media files`);

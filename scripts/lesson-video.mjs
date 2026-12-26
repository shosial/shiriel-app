// Turns one lesson from mobile/src/content into a real lesson video, in the app's look (docs/lesson-videos.md):
// presentation-style slides (layout inspired by Shiriel's sample deck: one huge bold title, short items in columns,
// recolored to the brand: warm paper, ink, one terracotta accent), timed to a Hebrew voiceover, one chapter after another.
// It also builds the audio form (the voiceover plus the "audioOnly" lines that tell in words what the video shows),
// Hebrew captions for both, and a small manifest the app's player reads (chapter starts, cues, files).
//
// Run: node scripts/lesson-video.mjs <lessonId>
// Needs: Playwright with Chromium (like make-icons.mjs), ffmpeg, and the voiceover in media-src/<lessonId>/:
//   voice.json  { "voice": "...", "lines": [{ "file": "line0.mp3", "duration": 27.01 }, ...] }
//   lines in order: the "say" of every chapter, then the "audioOnly" of the chapters that have one.
// Without the mp3 files it still renders, with silence of the same length (to check the slides).
import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { general } from "../src/agents/address.js";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
if (!id) throw new Error("usage: node scripts/lesson-video.mjs <lessonId>");

// ---- the lesson ----
const contentDir = path.join(root, "mobile/src/content");
let lesson, domain;
for (const f of fs.readdirSync(contentDir).filter(f => f.endsWith(".json"))) {
  const d = general(JSON.parse(fs.readFileSync(path.join(contentDir, f), "utf8")));
  const l = d.lessons?.find(x => x.id === id);
  if (l) { lesson = l; domain = d; }
}
if (!lesson) throw new Error(`no lesson ${id}`);

const src = path.join(root, "media-src", id);
const voice = JSON.parse(fs.readFileSync(path.join(src, "voice.json"), "utf8"));
const n = lesson.chapters.length;
const sayLines = voice.lines.slice(0, n);
const extraLines = voice.lines.slice(n);
const hasAudio = voice.lines.every(l => fs.existsSync(path.join(src, l.file)));

const work = path.join(root, "media-src", id, "build");
fs.mkdirSync(work, { recursive: true });
const outDir = path.join(root, "mobile/assets/lessons", id);
fs.mkdirSync(outDir, { recursive: true });

// ---- the brand (src/theme/colors.ts, light) ----
const C = { paper: "#faf7f2", ink: "#2a241f", accent: "#b9532e", hero: "#f1e3d6", line: "rgba(42,36,31,0.14)", sub: "rgba(42,36,31,0.6)" };
const font = f => `data:font/ttf;base64,${fs.readFileSync(path.join(root, "mobile/assets/fonts", f)).toString("base64")}`;
const css = `
@font-face{font-family:A;font-weight:400;src:url(${font("Assistant_400.ttf")})}
@font-face{font-family:A;font-weight:600;src:url(${font("Assistant_600.ttf")})}
@font-face{font-family:A;font-weight:700;src:url(${font("Assistant_700.ttf")})}
@font-face{font-family:A;font-weight:800;src:url(${font("Assistant_800.ttf")})}
@font-face{font-family:P;font-weight:500;src:url(${font("Poppins_500Medium.ttf")})}
*{box-sizing:border-box;margin:0}
body{width:1920px;height:1080px;overflow:hidden;font-family:A;direction:rtl}
.s{position:relative;width:1920px;height:1080px;padding:110px 130px;overflow:hidden}
.mark{position:absolute;left:130px;bottom:80px;font-family:P;font-size:22px;letter-spacing:5px;opacity:.5;direction:ltr}
.kicker{font-size:42px;font-weight:700;color:${C.accent}}
.ghost{position:absolute;font-weight:800;line-height:.8;white-space:nowrap;pointer-events:none}
.cols{position:absolute;right:130px;left:130px;bottom:130px;display:flex;gap:56px}
.col{flex:1;border-top:3px solid ${C.ink};padding-top:26px;transition:none}
.col .num{font-size:40px;font-weight:700;color:${C.accent};margin-bottom:12px}
.col .tx{font-size:44px;font-weight:600;line-height:1.25;color:${C.ink}}
.col.off{opacity:.16}
.col.now{border-top-color:${C.accent}}`;
const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const two = i => String(i + 1).padStart(2, "0");
const strip = s => s.replace(/^\d+\.\s*/, ""); // "1. פתיחה" -> "פתיחה", the number is drawn apart

const slides = {
  // opening: ink, a huge title, the course word as a ghost behind it (like the sample deck's cover)
  intro: () => `<div class="s" style="background:${C.ink};color:${C.paper}">
    <div class="ghost" style="left:-40px;bottom:-60px;font-size:420px;color:rgba(250,247,242,.05)">${esc(domain.course.split(" ")[0])}</div>
    <div class="kicker" style="color:#e9a385">${esc(domain.course)} · שיעור ${lesson.number}</div>
    <div style="font-size:190px;font-weight:800;line-height:.98;letter-spacing:-2px;margin-top:40px;max-width:1660px">${esc(lesson.title)}</div>
    <div style="font-size:56px;font-weight:400;line-height:1.35;margin-top:44px;max-width:1300px;opacity:.75">${esc(lesson.teaser)}</div>
    <div class="mark" style="color:${C.paper}">Si</div></div>`,
  // a chapter opens: ink, the big chapter number in terracotta and the title
  chapter: i => `<div class="s" style="background:${C.ink};color:${C.paper};display:flex;flex-direction:column;justify-content:center">
    <div class="ghost" style="left:60px;top:40px;font-size:640px;color:rgba(250,247,242,.05);font-family:A">${two(i)}</div>
    <div style="font-size:40px;font-weight:700;color:#e9a385">פרק ${two(i)}</div>
    <div style="font-size:210px;font-weight:800;line-height:.98;letter-spacing:-2px;margin-top:26px;max-width:1660px">${esc(lesson.chapters[i].title)}</div></div>`,
  // the chapter's points: paper, the title big at the top, the points in columns at the bottom, shown one by one
  points: (i, shown) => {
    const ch = lesson.chapters[i];
    const many = ch.slide.length > 3;
    return `<div class="s" style="background:${C.paper};color:${C.ink}">
    <div class="kicker">פרק ${two(i)}</div>
    <div style="font-size:${ch.title.length > 22 ? 168 : 200}px;font-weight:800;line-height:.98;letter-spacing:-2px;margin-top:18px;max-width:1660px">${esc(ch.title)}</div>
    <div class="cols" style="gap:${many ? 40 : 64}px">${ch.slide.map((p, k) => `<div class="col ${k < shown ? (k === shown - 1 ? "now" : "") : "off"}">
      <div class="num">${two(k)}</div><div class="tx" style="font-size:${many ? 50 : 62}px">${esc(strip(p))}</div></div>`).join("")}</div>
    <div class="mark" style="color:${C.ink}">Si</div></div>`;
  },
  // the end: the task of the day on the soft terracotta card color, like the next step in the app
  outro: () => `<div class="s" style="background:${C.hero};color:${C.ink};display:flex;flex-direction:column;justify-content:center">
    <div class="kicker">המשימה של היום</div>
    <div style="font-size:140px;font-weight:800;line-height:1.02;letter-spacing:-1px;margin-top:30px;max-width:1660px">${esc(lesson.task.text)}</div>
    <div style="font-size:56px;line-height:1.35;margin-top:40px;max-width:1300px;color:${C.sub}">${esc(lesson.task.why)}</div>
    <div class="mark" style="color:${C.ink}">Si</div></div>`,
};

// ---- the timeline ----
const INTRO = 4, OUTRO = 6, CARD = 2.6, GAP = 0.7, FADE = 0.45;
// when to show each point: where its words first come up in the chapter's script (a share of the spoken length)
function revealTimes(ch, dur) {
  const say = ch.say;
  const words = s => strip(s).replace(/[^֐-׿A-Za-z0-9% ]/g, " ").split(/\s+/).filter(w => w.length >= 3);
  let last = CARD;
  return ch.slide.map((p, k) => {
    let at = -1;
    for (const w of words(p)) { const x = say.indexOf(w, 0); if (x >= 0 && (at < 0 || x < at)) at = x; }
    let t = at >= 0 ? (at / say.length) * dur : CARD + ((dur - CARD) * k) / ch.slide.length;
    t = Math.max(t, k === 0 ? CARD : last + 1.4);
    t = Math.min(t, dur - 1.5 * (ch.slide.length - k));
    last = t;
    return t;
  });
}

const beats = []; // { html, start, dur }
const chapterStarts = [];
const cues = [];
let t = 0;
beats.push({ html: slides.intro(), start: 0, dur: INTRO });
t = INTRO;
lesson.chapters.forEach((ch, i) => {
  chapterStarts.push(i === 0 ? 0 : t);
  const voiced = sayLines[i].duration;
  const dur = voiced + GAP;
  const times = revealTimes(ch, voiced);
  beats.push({ html: slides.chapter(i), start: t, dur: CARD });
  const states = [{ at: CARD, shown: 0 }, ...times.map((x, k) => ({ at: x, shown: k + 1 }))].filter((s, k, a) => !(k === 0 && a[1] && a[1].at <= CARD + 0.05));
  states.forEach((s, k) => {
    const end = k + 1 < states.length ? states[k + 1].at : dur;
    beats.push({ html: slides.points(i, s.shown), start: t + s.at, dur: end - s.at });
  });
  cues.push(...phraseCues(ch.say, t, voiced));
  t += dur;
});
beats.push({ html: slides.outro(), start: t, dur: OUTRO });
const total = t + OUTRO;

// captions: the script cut at punctuation into short lines, each timed by its share of the letters
function phraseCues(text, start, dur) {
  const parts = text.split(/(?<=[.,?!:;]״?)\s+/).map(s => s.trim()).filter(Boolean); // not inside numbers like 2,500
  const lines = [];
  for (const p of parts) {
    const prev = lines[lines.length - 1];
    if (prev && (prev.length + p.length < 46 || p.replace(/[^֐-׿]/g, "").length < 6)) lines[lines.length - 1] = `${prev} ${p}`;
    else lines.push(p);
  }
  const letters = lines.reduce((s, l) => s + l.length, 0);
  let at = start;
  return lines.map(l => { const d = (l.length / letters) * dur; const c = { start: +at.toFixed(2), end: +(at + d).toFixed(2), text: l.replace(/[,:;]$/, "") }; at += d; return c; });
}

// ---- draw the slides ----
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
for (const [k, b] of beats.entries()) {
  await page.setContent(`<!doctype html><html dir="rtl" lang="he"><head><style>${css}</style></head><body>${b.html}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  b.png = path.join(work, `beat-${String(k).padStart(3, "0")}.png`);
  await page.screenshot({ path: b.png });
}
// a cover for the library and "continue" cards (400x500, like assets/covers)
await page.setViewportSize({ width: 400, height: 500 });
await page.setContent(`<!doctype html><html dir="rtl" lang="he"><head><style>${css}body{width:400px;height:500px}</style></head><body>
  <div style="width:400px;height:500px;background:${C.ink};color:${C.paper};padding:34px 30px;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end">
  <div class="ghost" style="left:-10px;top:-20px;font-size:220px;color:rgba(250,247,242,.06)">${lesson.number}</div>
  <div style="font-size:19px;font-weight:700;color:#e9a385">${esc(domain.course)}</div>
  <div style="font-size:50px;font-weight:800;line-height:1.02;margin-top:12px">${esc(lesson.title)}</div>
  <div style="margin-top:22px;display:flex;align-items:center;gap:10px;font-size:18px;font-weight:600;opacity:.8"><span style="width:34px;height:34px;border-radius:17px;background:${C.paper};display:inline-flex;align-items:center;justify-content:center"><span style="border-left:11px solid ${C.ink};border-top:7px solid transparent;border-bottom:7px solid transparent;margin-left:3px;transform:scaleX(-1)"></span></span>סרטון</div></div></body></html>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(outDir, "cover.jpg"), type: "jpeg", quality: 88 });
await browser.close();

// ---- the sound ----
const ff = args => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
const silence = (sec, out) => ff(["-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", sec.toFixed(3), "-c:a", "pcm_s16le", out]);
// one voice line, padded with silence to exactly its slot
const slot = (line, sec, out) => {
  const f = path.join(src, line.file);
  if (hasAudio) ff(["-i", f, "-af", `aresample=44100,pan=mono|c0=c0,apad=whole_dur=${sec.toFixed(3)}`, "-t", sec.toFixed(3), "-c:a", "pcm_s16le", out]);
  else silence(sec, out);
};
const join = (files, out) => {
  const list = path.join(work, path.basename(out) + ".txt");
  fs.writeFileSync(list, files.map(f => `file '${f}'`).join("\n"));
  ff(["-f", "concat", "-safe", "0", "-i", list, "-c", "copy", out]);
};
const vParts = [path.join(work, "v-intro.wav")];
silence(INTRO, vParts[0]);
lesson.chapters.forEach((_, i) => { const o = path.join(work, `v-${i}.wav`); slot(sayLines[i], sayLines[i].duration + GAP, o); vParts.push(o); });
vParts.push(path.join(work, "v-outro.wav"));
silence(OUTRO, vParts[vParts.length - 1]);
join(vParts, path.join(work, "video-voice.wav"));

// ---- the video: every slide held for its time, a soft cross-fade between them ----
const inputs = [], filters = [];
beats.forEach((b, k) => { inputs.push("-loop", "1", "-framerate", "30", "-t", (b.dur + (k < beats.length - 1 ? FADE : 0)).toFixed(3), "-i", b.png); });
let prev = "[0:v]", acc = 0;
for (let k = 1; k < beats.length; k++) {
  acc += beats[k - 1].dur;
  const out = k === beats.length - 1 ? "[v]" : `[x${k}]`;
  filters.push(`${prev}[${k}:v]xfade=transition=fade:duration=${FADE}:offset=${acc.toFixed(3)}${out}`);
  prev = out;
}
const video = path.join(outDir, "video.mp4");
ff([...inputs, "-i", path.join(work, "video-voice.wav"), "-filter_complex", filters.join(";") + ";[v]scale=1280:720,format=yuv420p[vo]",
  "-map", "[vo]", "-map", `${beats.length}:a`, "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-tune", "stillimage", "-r", "30",
  "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", "-t", total.toFixed(3), video]);

// ---- the audio form (talk lessons only): each chapter's words, then what the video shows, said in words ----
let audio;
if (!lesson.visualOnly) {
  const aParts = [], aStarts = [], aCues = [];
  let at = 0, x = 0;
  lesson.chapters.forEach((ch, i) => {
    aStarts.push(at);
    const o = path.join(work, `a-${i}.wav`);
    slot(sayLines[i], sayLines[i].duration + 0.5, o); aParts.push(o);
    aCues.push(...phraseCues(ch.say, at, sayLines[i].duration));
    at += sayLines[i].duration + 0.5;
    if (ch.audioOnly) {
      const line = extraLines[x++];
      const e = path.join(work, `a-${i}-extra.wav`);
      slot(line, line.duration + 0.8, e); aParts.push(e);
      aCues.push(...phraseCues(ch.audioOnly, at, line.duration));
      at += line.duration + 0.8;
    }
  });
  join(aParts, path.join(work, "audio.wav"));
  const file = path.join(outDir, "audio.mp3");
  ff(["-i", path.join(work, "audio.wav"), "-c:a", "libmp3lame", "-b:a", "80k", file]); // mp3 plays everywhere (m4a is not reviewed for sharing)
  audio = { file: "audio.mp3", duration: +at.toFixed(2), chapters: aStarts.map(s => +s.toFixed(2)), cues: aCues };
}

// ---- the manifest the app reads ----
const manifest = {
  lessonId: id, voice: voice.voice, withSound: hasAudio,
  video: { file: "video.mp4", duration: +total.toFixed(2), chapters: chapterStarts.map(s => +s.toFixed(2)), cues },
  ...(audio ? { audio } : {}),
};
fs.writeFileSync(path.join(contentDir, "media", `${id}.json`), JSON.stringify(manifest, null, 2) + "\n");
// a WebVTT file too, for any other player
const vtt = c => `WEBVTT\n\n${c.map(q => `${fmtT(q.start)} --> ${fmtT(q.end)}\n${q.text}`).join("\n\n")}\n`;
function fmtT(s) { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = (s % 60).toFixed(3).padStart(6, "0"); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${r}`; }
fs.writeFileSync(path.join(outDir, "video.he.vtt"), vtt(cues));
if (audio) fs.writeFileSync(path.join(outDir, "audio.he.vtt"), vtt(audio.cues));
const size = f => `${(fs.statSync(path.join(outDir, f)).size / 1024 / 1024).toFixed(1)} MB`;
console.log(`${id}: ${beats.length} slides, video ${total.toFixed(1)}s (${size("video.mp4")})${audio ? `, audio ${audio.duration}s (${size("audio.mp3")})` : ""}${hasAudio ? "" : " [no voice files yet: silent]"}`);

// Brings the Hebrew voiceover of every lesson into media-src/<lessonId>/ (docs/lesson-videos.md).
// The voiceovers were made in vidIQ in batches (media-src/voice-batches.json): one mp3 per batch, lines in
// order, with each line's length. This downloads each batch once and cuts it into line0.mp3, line1.mp3 ...
// per lesson, and writes media-src/<id>/voice.json. Then: node scripts/lesson-video.mjs <id> for each lesson.
//   node scripts/fetch-voice.mjs            (all lessons)
//   node scripts/fetch-voice.mjs sales-2    (only these)
// Needs network access to assets.vidiq.com, and ffmpeg.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = path.join(root, "media-src");
const { voice, batches, retakes = [] } = JSON.parse(fs.readFileSync(path.join(src, "voice-batches.json"), "utf8"));
const only = new Set(process.argv.slice(2));

for (const [n, batch] of batches.entries()) {
  const wanted = batch.lessons.some(([id]) => !only.size || only.has(id));
  if (!wanted) continue;
  const whole = path.join(src, "build", `batch${n}.mp3`);
  fs.mkdirSync(path.dirname(whole), { recursive: true });
  if (!fs.existsSync(whole)) {
    const res = await fetch(batch.url);
    if (!res.ok) throw new Error(`batch ${n}: HTTP ${res.status} (is assets.vidiq.com allowed?)`);
    fs.writeFileSync(whole, Buffer.from(await res.arrayBuffer()));
  }
  let at = 0, line = 0;
  for (const [id, count] of batch.lessons) {
    const dir = path.join(src, id);
    const lines = [];
    for (let i = 0; i < count; i++, line++) {
      const duration = batch.durations[line];
      if (!only.size || only.has(id)) {
        fs.mkdirSync(dir, { recursive: true });
        execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", at.toFixed(3), "-t", duration.toFixed(3), "-i", whole,
          "-c:a", "libmp3lame", "-b:a", "96k", path.join(dir, `line${i}.mp3`)]);
        lines.push({ file: `line${i}.mp3`, duration: Math.round(duration * 1000) / 1000 });
      }
      at += duration;
    }
    // a line that was recorded again on its own replaces the one from the batch
    for (const r of lines.length ? retakes.filter(r => r.id === id) : []) {
      const res = await fetch(r.url);
      if (!res.ok) throw new Error(`retake ${id} line ${r.line}: HTTP ${res.status}`);
      fs.writeFileSync(path.join(dir, `line${r.line}.mp3`), Buffer.from(await res.arrayBuffer()));
      lines[r.line].duration = Math.round(r.duration * 1000) / 1000;
    }
    if (lines.length) {
      fs.writeFileSync(path.join(dir, "voice.json"), JSON.stringify({ voice, lines }, null, 2) + "\n");
      console.log(id, lines.length, "lines");
    }
  }
}

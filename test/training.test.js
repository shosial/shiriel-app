// The ten-stage training (mobile/src/data/training.ts) and what hangs on it: every lesson has one place, every stage ends in
// an asset, and every id that the path points at exists. Also the contrast of the text colors, so small text stays readable.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { loadDomains } from "../src/agents/knowledge.js";

const read = f => readFileSync(new URL(`../mobile/src/${f}`, import.meta.url), "utf8");
const lessons = [...loadDomains().values()].flatMap(d => d.lessons.map(l => l.id));
const source = read("data/training.ts");
const stages = [...source.matchAll(/\{ id: "(j\d+)", title: "([^"]+)"[\s\S]*?own: "[^"]+"[\s\S]*?core: \[([^\]]*)\],\s*more: \[([^\]]*)\]/g)]
  .map(([, id, title, core, more]) => ({ id, title, core: [...core.matchAll(/"([^"]+)"/g)].map(m => m[1]), more: [...more.matchAll(/"([^"]+)"/g)].map(m => m[1]) }));
const isLesson = x => x[1] !== ":";

test("ten stages, and every lesson of the course is in exactly one", () => {
  assert.equal(stages.length, 10);
  // from the head to the hands: business, offer and message come before content, filming and campaigns; selling and keeping clients after
  assert.deepEqual(stages.map(x => x.title), ["זהות ומיינדסט", "הבנת עסק וכסף", "אבחון והצעה", "קהל ומסר", "תוכן וסושיאל", "צילום ועריכה", "קמפיינים ומספרים", "מכירה ותמחור", "ניהול לקוח ושימור", "בניית העסק שלך"]);
  const placed = stages.flatMap(s => [...s.core.filter(isLesson), ...s.more]);
  assert.deepEqual([...placed].sort(), [...lessons].sort());
});

test("every stage ends with an asset and a milestone, and points only at things that exist", () => {
  const assets = new Set([...read("data/portfolio.ts").matchAll(/\{ id: "([a-z]+)", title/g)].map(m => m[1]));
  const drills = new Set([...read("data/practice.ts").matchAll(/id: "([a-z]+)"/g)].map(m => m[1]));
  for (const s of stages) {
    assert.ok(s.core.some(x => x.startsWith("a:")), `${s.id}: an asset`);
    assert.ok(s.core.at(-1).startsWith("m:"), `${s.id}: a milestone at the end`);
    for (const x of s.core) {
      if (x.startsWith("a:")) assert.ok(assets.has(x.slice(2)), x);
      if (x.startsWith("p:") && x !== "p:talk") assert.ok(drills.has(x.slice(2)), x);
    }
    assert.ok(existsSync(new URL(`../mobile/assets/covers/stage-${s.id.slice(1)}.jpg`, import.meta.url)), `${s.id}: cover`);
  }
});

test("every lesson that a screen, an asset or an answer points at exists", () => {
  for (const f of ["data/portfolio.ts", "data/practice.ts", "data/path.ts", "data/screens.ts", "data/program.ts"])
    for (const [, id] of read(f).matchAll(/lessonId: "([^"]+)"/g)) assert.ok(lessons.includes(id), `${f}: ${id}`);
});

test("the text colors are readable on their backgrounds (4.5:1), in every look", () => {
  const rgba = v => v.startsWith("#") ? [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)).concat(1) : v.match(/[\d.]+/g).map(Number);
  const over = (a, b) => a.slice(0, 3).map((x, i) => x * a[3] + b[i] * (1 - a[3]));
  const lum = c => c.slice(0, 3).map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (fg, bg) => { const b = rgba(bg); const [x, y] = [lum(over(rgba(fg), b)), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const css = read("theme/colors.ts");
  for (const [, name, body] of css.matchAll(/const (light|dark|inkLight|inkDark)\b[^{]*\{([\s\S]*?)\n\};/g)) {
    const c = Object.fromEntries([...body.matchAll(/(\w+): "([^"]+)"/g)].map(m => [m[1], m[2]]));
    for (const [fg, bg] of [["label", "groupedBackground"], ["secondaryLabel", "groupedBackground"], ["secondaryLabel", "cell"], ["accent", "groupedBackground"], ["accent", "cell"], ["onHero", "hero"], ["heroSub", "hero"], ["heroAccent", "hero"], ["onCta", "cta"], ["onSoft", "soft"], ["onTint", "tint"]]) {
      if (!c[fg] || !c[bg]) continue; // a look that builds on another one
      assert.ok(ratio(c[fg], c[bg]) >= 4.5, `${name}: ${fg} on ${bg} is ${ratio(c[fg], c[bg]).toFixed(2)}`);
    }
  }
});

test("lessons on opening a business show dated numbers and official pages", async () => {
  const { default: fs } = await import("node:fs");
  const area = JSON.parse(fs.readFileSync(new URL("../mobile/src/content/business-setup.json", import.meta.url), "utf8"));
  for (const l of area.lessons) {
    assert.match(l.facts?.checked ?? "", /^\d{4}-\d{2}-\d{2}$/, l.id);
    assert.ok(l.facts.sources.length, l.id);
    for (const s of l.facts.sources) assert.match(s.url, /^https:\/\/www\.(gov|btl\.gov|kolzchut\.org)\.il\//, l.id);
  }
  // the newer lessons keep yearly numbers out of the recorded words, so January does not need a new recording
  for (const l of area.lessons.filter(x => x.number >= 4)) for (const ch of l.chapters) assert.doesNotMatch(ch.say, /122,833|1,775,000|7,703|82,614|6,885/, l.id);
});

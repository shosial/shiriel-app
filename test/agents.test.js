// The course content (mobile/src/content) and the AI agents built on it (src/agents).
// The content must stay in the shape the app and the agents expect, and every agent must be limited to it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadDomains, loadGuides, material } from "../src/agents/knowledge.js";
import { agents, systemPrompt, NO_MATERIAL } from "../src/agents/agents.js";

const domains = [...loadDomains().values()];
const kinds = new Set(["choice", "truefalse", "fill", "order"]);

test("every area has a summary, lessons in three forms, a quiz and a daily task", () => {
  assert.ok(domains.length >= 6);
  const ids = new Set();
  for (const d of domains) {
    assert.ok(d.id && d.title && d.course && d.summary.line, d.id);
    assert.ok(d.summary.points.length >= 3, `${d.id}: summary points`);
    assert.ok(d.lessons.length >= 1, `${d.id}: lessons`);
    for (const l of d.lessons) {
      assert.ok(!ids.has(l.id), `duplicate lesson id ${l.id}`);
      ids.add(l.id);
      assert.ok(l.chapters.length >= 2, `${l.id}: chapters`);
      for (const ch of l.chapters) {
        assert.ok(ch.title && ch.show && ch.say && ch.slide.length, `${l.id}: chapter "${ch.title}" needs show, say and slide`);
      }
      assert.ok(l.quiz.length >= 5 && l.quiz.length <= 7, `${l.id}: 5 to 7 quiz questions`);
      for (const q of l.quiz) {
        assert.ok(kinds.has(q.kind) && q.q && q.why, `${l.id}: question "${q.q}"`);
        if (q.kind === "choice" || q.kind === "fill") assert.ok(q.answer >= 0 && q.answer < q.options.length, `${l.id}: answer in range for "${q.q}"`);
        if (q.kind === "truefalse") assert.equal(typeof q.answer, "boolean");
        if (q.kind === "order") assert.ok(q.parts.length >= 2);
      }
      assert.ok(l.task.text && l.task.why, `${l.id}: daily task`);
    }
  }
});

test("lesson text uses general language, not feminine-only forms", () => {
  // a few feminine-only forms that slipped into earlier copy; quotes of a person speaking are allowed
  const feminineOnly = [/(^|\s)את יכולה/, /(^|\s)תלמדי(\s|$)/, /(^|\s)תכתבי(\s|$)/, /(^|\s)תשלחי(\s|$)/, /(^|\s)נסי(\s|$)/];
  for (const d of domains) for (const l of d.lessons) for (const ch of l.chapters) {
    for (const re of feminineOnly) assert.ok(!re.test(ch.say), `${l.id}: "${re}" in "${ch.title}"`);
  }
});

test("every agent answers only from known areas and says when there is no material", () => {
  const areas = new Set(domains.map(d => d.id));
  assert.equal(new Set(agents.map(a => a.id)).size, agents.length);
  for (const a of agents) {
    assert.ok(a.areas.length && a.areas.every(x => areas.has(x)), `${a.id}: areas`);
    const p = systemPrompt(a.id);
    assert.ok(p.includes(NO_MATERIAL), `${a.id}: no-material answer`);
    assert.ok(p.includes("רק מתוך החומר"), `${a.id}: only from the material`);
    for (const x of a.areas) assert.ok(p.includes(`<material area="${x}">`), `${a.id}: material for ${x}`);
    for (const x of areas) if (!a.areas.includes(x)) assert.ok(!p.includes(`<material area="${x}">`), `${a.id}: no material from ${x}`);
  }
  // the general assistant sees every area
  assert.deepEqual(new Set(agents.find(a => a.id === "assistant").areas), areas);
});

test("unknown areas and agents fail loudly", () => {
  assert.throws(() => material(["nope"]));
  assert.throws(() => systemPrompt("nope"));
});

test("lessons that show actions on screen are video only (no audio, no drive mode)", () => {
  // Shiriel, 14.12.2026: screen demos and tool walkthroughs cannot be followed by ear
  const visual = new Set(["setup-2", "paid-2", "ai-marketing-2", "editing-1", "editing-2",
    "basics-2", "basics-3", "basics-4", "basics-5", "basics-6", "ai-marketing-4", "organic-7", "systems-2", "systems-3", "systems-4", "ai-talk-4", "ai-talk-5"]);
  for (const d of domains) for (const l of d.lessons) {
    if (l.visualOnly !== undefined) assert.equal(typeof l.visualOnly, "boolean", `${l.id}: visualOnly must be true or false`);
    assert.equal(Boolean(l.visualOnly), visual.has(l.id), `${l.id}: visualOnly`);
  }
});

test("every lesson of the mentoring program's 8 meetings exists", async () => {
  // mobile/src/data/program.ts lists the meetings Shiriel set (16.12.2026); a missing id would break the screen
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../mobile/src/data/program.ts", import.meta.url), "utf8");
  const ids = [...src.matchAll(/lessonIds: \[([^\]]*)\]/g)].flatMap(m => [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]));
  assert.equal(src.match(/number: \d+/g).length, 8);
  const known = new Set(domains.flatMap(d => d.lessons.map(l => l.id)));
  for (const id of ids) assert.ok(known.has(id), `program: unknown lesson ${id}`);
});

test("client message templates are complete and in general language", async () => {
  // mobile/src/data/client-system.ts (16.12.2026): every group has templates, ids are unique, no feminine-only forms
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../mobile/src/data/client-system.ts", import.meta.url), "utf8");
  const ids = [...src.matchAll(/\{ id: "([^"]+)", group: "(\w+)"/g)];
  assert.ok(ids.length >= 15);
  assert.equal(new Set(ids.map(m => m[1])).size, ids.length);
  for (const g of [...src.matchAll(/\{ key: "(\w+)", label: "[^"]+" \}/g)].map(m => m[1]).filter(k => !["plan", "create", "approve", "live"].includes(k))) {
    assert.ok(ids.some(m => m[2] === g), `group ${g} has templates`);
  }
  for (const re of [/(^|\s)את יכולה/, /(^|\s)תשלחי(\s|$)/, /(^|\s)תכתבי(\s|$)/]) assert.ok(!re.test(src), String(re));
});

test("every Claude tool has its lesson, its areas, the no-invention rule, and an up-to-date skill file", async () => {
  // mobile/src/content/tools/claude-tools.json (16.12.2026): the app shows it, the agents use it, scripts/make-skills.mjs writes the skills
  const { tools, toolPrompt } = await import("../src/agents/agents.js");
  const { skillFile, skillsDir } = await import("../scripts/make-skills.mjs");
  const { readFileSync } = await import("node:fs");
  const lessons = new Set(domains.flatMap(d => d.lessons.map(l => l.id)));
  const areas = new Set(domains.map(d => d.id));
  assert.ok(tools.length >= 5);
  assert.equal(new Set(tools.map(t => t.id)).size, tools.length);
  for (const t of tools) {
    assert.ok(t.title && t.line && t.when && t.output && t.prompt && t.bring.length, `${t.id}: fields`);
    assert.match(t.name, /^[a-z0-9-]+$/, `${t.id}: skill name`);
    assert.ok(lessons.has(t.lessonId), `${t.id}: lesson ${t.lessonId}`);
    assert.ok(t.areas.every(a => areas.has(a)), `${t.id}: areas`);
    assert.ok(t.prompt.includes("לא להמציא"), `${t.id}: must not invent facts or numbers`);
    const p = toolPrompt(t.id);
    assert.ok(p.includes("רק מתוך החומר") && p.includes(NO_MATERIAL), `${t.id}: agent rules`);
    for (const a of t.areas) assert.ok(p.includes(`<material area="${a}">`), `${t.id}: material for ${a}`);
    const file = readFileSync(`${skillsDir}/${t.name}/SKILL.md`, "utf8");
    assert.equal(file, skillFile(t), `${t.id}: run node scripts/make-skills.mjs`);
  }
  assert.throws(() => toolPrompt("nope"));
});

test("every guide belongs to a known area, is well formed, and reaches that area's agents", () => {
  const areas = loadDomains();
  const guides = loadGuides();
  assert.ok(guides.length >= 5);
  const ids = new Set();
  for (const g of guides) {
    assert.ok(!ids.has(g.id), `${g.id}: duplicate id`); ids.add(g.id);
    assert.ok(areas.has(g.domain), `${g.id}: unknown area ${g.domain}`);
    assert.ok(["guide", "checklist"].includes(g.kind), `${g.id}: kind`);
    assert.ok(g.title && g.line && g.intro && g.minutes > 0, `${g.id}: title, line, intro, minutes`);
    assert.match(g.updated, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(g.sections.length > 0 && g.sections.every(s => s.title && s.items.length > 0), `${g.id}: sections`);
    for (const s of g.sources) assert.match(s.url, /^https:\/\//);
    assert.ok(material([g.domain]).includes(`מדריך: ${g.title}`), `${g.id}: in the ${g.domain} material`);
  }
});

test("showing up on camera is part of the method: nothing teaches a business without it", () => {
  // Shiriel, 24.12.2026. Starting small is fine, staying without a face is not.
  const without = /לא חייבים להופיע|לא צריך להופיע|גם בלי להופיע|בלי להופיע מול|לא רוצים להופיע|לא רוצים פנים|לא דורש להופיע|להופיע מדי פעם/;
  const all = JSON.stringify([domains, [...loadGuides().values()]]);
  assert.doesNotMatch(all, without);
  for (const a of agents) {
    assert.doesNotMatch(a.role, without, a.id);
    assert.ok(systemPrompt(a.id).includes("חשיפה היא חלק מהשיטה"), a.id);
  }
});

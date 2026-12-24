// The ready prompts (mobile/src/data/prompts.ts): one for each of the ten AI lessons, every detail has a field, and the AI is
// never asked to decide instead of the person or to invent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { promptGroups, prompts } from "../mobile/src/data/prompts.ts";
import { systems } from "../mobile/src/data/systems.ts";
import { bots } from "../mobile/src/data/bots.ts";

const area = id => JSON.parse(readFileSync(new URL(`../mobile/src/content/${id}.json`, import.meta.url), "utf8")).lessons;

test("every lesson opens its own prompt, and every prompt has its lesson and group", () => {
  const lessons = [...area("ai-talk"), ...area("ai-life")];
  assert.deepEqual(prompts.map(p => p.lessonId), lessons.map(l => l.id));
  for (const p of prompts) {
    assert.equal(lessons.find(l => l.id === p.lessonId).open.href, `/prompt/${p.id}`);
    assert.ok(promptGroups.some(g => g.key === p.group), p.id);
  }
  const ids = [...prompts, ...systems, ...bots].map(x => x.id);
  assert.equal(new Set(ids).size, ids.length, "they share one store, so ids must differ");
});

test("every detail in a prompt has a field, and every field is used", () => {
  for (const p of prompts) {
    const used = new Set([...JSON.stringify(p.steps).matchAll(/\{(\w+)\}/g)].map(m => m[1]));
    assert.deepEqual([...used].sort(), p.fields.map(f => f.key).sort(), p.id);
    assert.ok(p.checks.length >= 3 && p.steps.every(s => s.title && s.where && s.texts.length), p.id);
  }
});

test("the person decides, and nothing private is asked for", () => {
  const text = id => JSON.stringify(prompts.find(p => p.id === id));
  assert.match(text("p-decide"), /לא להמליץ/);
  assert.match(text("p-decide"), /איש מקצוע/);
  assert.match(text("p-angle"), /לא לבחור במקומי/);
  assert.match(text("p-home"), /מספרי חשבון/);
  assert.match(text("p-meeting"), /לא נקבע/);
});

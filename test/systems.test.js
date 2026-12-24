// The five ready pieces of the systems course (mobile/src/data/systems.ts): one for each lesson, nothing without a field,
// even tables, and an agent that never acts without a person.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { systems } from "../mobile/src/data/systems.ts";
import { bots } from "../mobile/src/data/bots.ts";

const course = JSON.parse(readFileSync(new URL("../mobile/src/content/systems.json", import.meta.url), "utf8"));

test("every lesson opens its own piece, and every piece has its lesson", () => {
  assert.deepEqual(systems.map(s => s.lessonId), course.lessons.map(l => l.id));
  for (const s of systems) assert.equal(course.lessons.find(l => l.id === s.lessonId).open.href, `/systems?kit=${s.id}`);
  const ids = [...systems, ...bots].map(x => x.id);
  assert.equal(new Set(ids).size, ids.length, "they share one store, so ids must differ");
});

test("every detail has a field, and tables have the same number of columns in every row", () => {
  for (const s of systems) {
    const used = new Set([...JSON.stringify(s.steps).matchAll(/\{(\w+)\}/g)].map(m => m[1]));
    assert.deepEqual([...used].sort(), s.fields.map(f => f.key).sort(), s.id);
    for (const step of s.steps) {
      assert.ok(step.texts.length || step.table, `${s.id}: ${step.title}`);
      for (const row of step.table ?? []) assert.equal(row.length, step.table[0].length, `${s.id}: ${step.title}`);
      if (step.table) assert.ok(step.table.some(r => r.some(x => x.includes("דוגמה, למחוק"))), `${s.id}: the example row is marked`);
    }
  }
});

test("the agent's instructions keep a person in charge and forbid guessing", () => {
  const text = systems.find(s => s.id === "agent").steps[0].texts[0];
  for (const must of ["לא להמציא", "טיוטה בלבד", "אדם בודק ושולח", "להבטיח תוצאות", "לא לבצע אותן"]) assert.ok(text.includes(must), must);
});

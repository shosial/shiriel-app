// Lessons that wait for screenshots (mobile/src/data/held.ts) are left out of the public build, and only they.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { botsOpen, drafts, isOpen, waiting } from "../mobile/src/data/held.ts";

const dir = new URL("../mobile/src/content/", import.meta.url);
const lessons = readdirSync(dir).filter(f => f.endsWith(".json")).flatMap(f => JSON.parse(readFileSync(new URL(f, dir), "utf8")).lessons ?? []);

test("without the drafts flag, waiting lessons and the bots are closed", () => {
  assert.equal(drafts, false);
  assert.equal(botsOpen, false);
  for (const id of waiting) assert.ok(!isOpen(id) && lessons.some(l => l.id === id && l.visualOnly), id);
  assert.ok(isOpen("ai-talk-1") && isOpen("systems-1"));
});

test("the public site is built without the drafts flag, and no core lesson waits", () => {
  assert.doesNotMatch(readFileSync(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8"), /EXPO_PUBLIC_DRAFTS/);
  const training = readFileSync(new URL("../mobile/src/data/training.ts", import.meta.url), "utf8");
  const core = [...training.matchAll(/core: \[([^\]]*)\]/g)].map(m => m[1]).join();
  for (const id of waiting) assert.ok(!core.includes(`"${id}"`), id);
});

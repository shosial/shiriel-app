// The three questions at the end of every guide: only what was written is sent, and publishing is never assumed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { storyQuestions, storyText } from "../mobile/src/data/story.ts";

const read = p => readFileSync(new URL(`../mobile/src/${p}`, import.meta.url), "utf8");

test("three questions, and only the answered ones are in the message", () => {
  assert.equal(storyQuestions.length, 3);
  const text = storyText("עריכה", ["", " כתבתי לעסק אחד "], false);
  assert.match(text, /כתבתי לעסק אחד(?! )/);
  assert.ok(text.includes(storyQuestions[1].q) && !text.includes(storyQuestions[0].q) && !text.includes(storyQuestions[2].q));
});

test("without permission the message says not to publish, and the box starts empty", () => {
  assert.match(storyText("עריכה", ["כן"], false), /לא לפרסום/);
  assert.match(storyText("עריכה", ["כן"], true), /אפשר לפרסם/);
  assert.match(read("components/story.tsx"), /\[share, setShare\] = useState\(false\)/);
});

test("every guide ends with them, and the packages speak of the change", () => {
  assert.match(read("screens/guide.tsx"), /<Story guide=/);
  assert.match(read("data/plans.ts"), /מהאפס ללקוח ראשון, צעד אחד ביום/);
  assert.doesNotMatch(read("data/plans.ts") + read("screens/plans.tsx"), /\d+ (שיעורים|סוכנים)/);
});

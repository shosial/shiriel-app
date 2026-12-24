// The ready ManyChat bots (mobile/src/data/bots.ts): every detail in a message has a field, nothing half-filled goes unnoticed,
// all three fit in ManyChat's free plan, and there is always a person at the end.
import { test } from "node:test";
import assert from "node:assert/strict";
import { bots, fill, missing, storeKey, valueOf } from "../mobile/src/data/bots.ts";

test("every detail in every message has a field, and every field is used", () => {
  assert.equal(new Set(bots.map(b => b.id)).size, bots.length);
  for (const b of bots) {
    const all = JSON.stringify(b.steps);
    const used = new Set([...all.matchAll(/\{(\w+)\}/g)].map(m => m[1]));
    assert.deepEqual([...used].sort(), b.fields.map(f => f.key).sort(), b.id);
    assert.ok(b.steps.length >= 4 && b.steps.every(s => s.title && s.where && s.texts.length), b.id);
  }
});

test("a missing detail shows its name in brackets, a filled one goes in", () => {
  const [guide, price, call] = bots;
  assert.equal(valueOf(guide, "word", {}), "מדריך");
  assert.equal(valueOf(guide, "word", { "guide.word": "  " }), undefined);
  assert.match(fill(guide, "{gift}", {}), /^\[.+\]$/);
  assert.equal(fill(guide, "{gift}", { "guide.gift": "רשימה" }), "רשימה");
  assert.equal(storeKey(price, "business"), storeKey(call, "business"), "the business name is written once");
  const full = Object.fromEntries(price.fields.map(f => [storeKey(price, f.key), "x"]));
  assert.deepEqual(missing(price, full), []);
  for (const s of price.steps) for (const t of [...s.texts, ...(s.buttons ?? [])]) assert.doesNotMatch(fill(price, t, full), /[{}[\]]/);
});

test("the bots fit the free plan (3 custom keywords), at most 3 buttons in a message, and no feminine or masculine only wording", () => {
  assert.ok(bots.length <= 3);
  for (const b of bots) for (const s of b.steps) {
    assert.ok((s.buttons ?? []).length <= 3, `${b.id}: ${s.title}`);
    for (const t of s.texts) assert.doesNotMatch(t, /(^|\s)(את יכולה|אתה יכול|תכתבי|תכתוב|כתבי|שלחי|מוזמנת|מוזמן)(\s|$)/);
  }
});

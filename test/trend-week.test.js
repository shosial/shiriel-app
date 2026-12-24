// The weekly sheet (mobile/src/data/trend-week.ts): the week starts on Sunday, every detail has a field, and the rules stand.
import { test } from "node:test";
import assert from "node:assert/strict";
import { dayFor, days, fillSheet, isEmpty, sundayOf, waitsForNumbers, weekBefore } from "../mobile/src/data/trend-week.ts";

test("the week runs Sunday to Saturday, also across a year", () => {
  assert.equal(sundayOf("2026-12-27"), "2026-12-27");
  assert.equal(sundayOf("2026-12-26"), "2026-12-20");
  assert.equal(sundayOf("2027-01-01"), "2026-12-27");
  assert.equal(weekBefore("2027-01-03"), "2026-12-27");
  assert.deepEqual(["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-02"].map(dayFor), ["sun", "mon", "tue", "wed", "wed", "wed"]);
});

test("every detail in a prompt has a field, and an empty one is named", () => {
  const keys = days.flatMap(d => d.fields.map(f => f.key));
  assert.equal(new Set(keys).size, keys.length);
  for (const d of days.filter(x => x.copy)) {
    for (const [, k] of d.copy.text.matchAll(/\{(\w+)\}/g)) assert.ok(keys.includes(k), k);
    assert.doesNotMatch(fillSheet(d.copy.text, {}), /undefined|\{/);
  }
  assert.match(fillSheet("{topic}", { topic: " קפה " }), /^קפה$/);
});

test("last week's numbers are asked for once it is over, and only if there was a topic", () => {
  const w = (start, values) => ({ start, values, done: [] });
  const now = "2026-12-27";
  assert.equal(waitsForNumbers([w(now, { topic: "x" })], now), undefined);
  assert.equal(waitsForNumbers([w("2026-12-20", { area: "x" })], now), undefined);
  assert.equal(waitsForNumbers([w("2026-12-13", { topic: "a" }), w("2026-12-20", { topic: "b" })], now).values.topic, "b");
  assert.equal(waitsForNumbers([w("2026-12-20", { topic: "b", views: "300" })], now), undefined);
  assert.ok(isEmpty(undefined) && isEmpty(w(now, { topic: " " })) && !isEmpty(w(now, { topic: "x" })));
});

test("try before telling, show up, label AI, and never pass an example off as a client", () => {
  const checks = days.flatMap(d => d.checks).join("\n");
  for (const rule of [/לא העתקתי טקסט/, /עשיתי את זה בעצמי/, /ולא רק מסך או אווטאר/, /סרטון AI שנראה אמיתי מסומן/, /זו דוגמה/]) assert.match(checks, rule);
});

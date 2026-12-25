// "מאתר עסקים שצריכים אותך": Shiriel's wording word for word, and never shown as working before it is built.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { finder, finderReady } from "../mobile/src/data/finder.ts";

test("the wording is Shiriel's, word for word", () => {
  assert.equal(finder.link, "בחינם לומדים את השיטה ומוצאים חמישה עסקים. באפליקציה המערכת מוצאת אותם בשבילך כל שבוע.");
  assert.ok(finder.free.text.endsWith("פנייה ידנית אחד־אחד בלבד, לא שליחה המונית."));
  assert.ok(finder.paid.text.endsWith("רק מידע ציבורי, בלי סריקת אינסטגרם בניגוד לתנאים."));
});

test("the screen says the automatic search is not working yet", () => {
  assert.equal(finderReady, false);
  assert.match(readFileSync(new URL("../mobile/src/screens/finder.tsx", import.meta.url), "utf8"), /עדיין לא פועל/);
});

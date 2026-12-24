// The downloadable business dashboard: the files that the screen links to are published, and the unverified numbers are marked.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { businessFile, siteUrl } from "../mobile/src/data/links.ts";

test("both files are in the site and are real spreadsheets", () => {
  for (const url of Object.values(businessFile)) {
    const file = readFileSync(new URL(`../mobile/public${url.slice(siteUrl.length)}`, import.meta.url));
    assert.equal(file.subarray(0, 2).toString(), "PK", url);
  }
});

test("the screen says that pension and study fund numbers wait for verification", () => {
  assert.match(readFileSync(new URL("../mobile/src/screens/business-file.tsx", import.meta.url), "utf8"), /מספרי הפנסיה וקרן ההשתלמות[^.]*מחכים לאימות/);
});

// The packages as Shiriel set them (24.12.2026): both prices always together, no free package, a quota for each one, and one
// voice on the screens (singular, no promises).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../mobile/src/", import.meta.url);
const read = f => readFileSync(new URL(f, root), "utf8");
const plans = read("data/plans.ts");

test("three paid packages, each with the founders' price and the regular price after it", () => {
  const found = [...plans.matchAll(/id: "(\w+)", name: "[^"]+", line: "[^"]+", price: (\d+), founders: (\d+), foundersMonths: (\d+)/g)].map(m => [m[1], ...m.slice(2).map(Number)]);
  assert.deepEqual(found, [["base", 197, 127, 12], ["advanced", 497, 327, 12], ["personal", 2997, 1997, 6]]);
  const screen = read("screens/plans.tsx");
  for (const part of ["p.founders)", "foundersTotal(p)", "shekel(p.price)", "p.price * p.foundersMonths"]) assert.ok(screen.includes(part), part);
});

test("every package has a monthly quota that cannot be used up in a few days, and the warning comes at 80%", () => {
  const usage = read("data/usage.ts");
  const limits = name => Object.fromEntries([...usage.match(new RegExp(`const ${name}: [^{]*\\{([^}]+)\\}`))[1].matchAll(/(\w+): (\d+)/g)].map(m => [m[1], Number(m[2])]));
  const [month, day] = [limits("quota"), limits("daily")];
  for (const id of ["base", "advanced", "personal"]) assert.ok(day[id] > 0 && month[id] / day[id] >= 14, `${id}: at least two weeks at full use`);
  assert.match(usage, /WARN = 0\.8/);
});

test("the screens speak to one person", () => {
  const files = readdirSync(new URL("screens/", root), { recursive: true }).filter(f => f.endsWith(".tsx") && !f.startsWith("studio")).map(f => `screens/${f}`);
  for (const f of [...files, "components/own-business.tsx", "components/usage.tsx", "data/plans.ts", "data/usage.ts", "data/screens.ts", "data/training.ts", "data/portfolio.ts", "data/program.ts"])
    for (const line of read(f).split("\n").filter(l => !l.trim().startsWith("//")))
      assert.doesNotMatch(line, /(אתם|שלכם|עצמכם|אצלכם|סיימתם|עניתם)(?![א-ת])/, f);
});

test("ten founders' places, the price shown is the final one, and no yearly discount is invented", () => {
  assert.match(plans, /foundersPlaces = 10;/);
  assert.match(plans, /לא מתווסף מע״מ/);
  assert.match(read("screens/plans.tsx"), /גובה ההנחה יפורסם/);
});

test("only a real answer takes a question from the quota", () => {
  const ask = read("screens/ask.tsx");
  assert.match(ask, /if \(known\) usage\.count\(\);/);
  assert.equal(ask.match(/usage\.count\(/g).length, 1);
  assert.equal(ask.match(/השאלה הזאת לא ירדה מהמכסה/g).length, 2, "both forms of the no-material answer say so");
});

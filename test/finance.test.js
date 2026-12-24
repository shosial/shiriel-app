// The financial manager inside the app gives the same numbers as the spreadsheet (scripts/business-dashboard.py).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { campaignLeft, example, exampleDay, exampleMonth, mustBring, noBooks, overview, readDay, readNumber, split, yearly } from "../mobile/src/data/finance.ts";
import { checkCampaign } from "../mobile/src/data/campaign-check.ts";

const near = (got, want, what) => assert.ok(Math.abs(got - want) < 0.01, `${what}: ${got}, expected ${want}`);

test("a year of taxes, against an independent calculation", () => {
  // income, costs, months, settings: national insurance with health, tax, pension, study fund
  const cases = [
    [[240000, 30000, 12, { studyShare: 0.045 }], [28279.09, 22859.6, 14044.38, 9450]],
    [[60000, 5000, 12, { salary: 12000, points: 2.75 }], [9900, 10266.12, 2447.5, 0]],
    [[900000, 100000, 12, { pensionShare: 0.1, studyShare: 0.02 }], [102604.7, 236852.43, 80000, 16000]],
    [[80000, 10000, 9, { taxShare: 0.2 }], [5459.32, 10540.68, 3115, 0]],
    [[10000, 20000, 12, { studyShare: 0.045 }], [0, 0, 0, 0]],
  ];
  for (const [args, want] of cases) {
    const y = yearly(...args);
    [y.ni, y.tax, y.pension, y.study].forEach((v, i) => near(v, want[i], `${args[0]} #${i}`));
  }
});

test("the example gives the numbers of the example spreadsheet", () => {
  const o = overview(example, exampleMonth, exampleDay);
  near(o.aside, 0.135615, "share");
  const m = { income: 4800, costs: 1450, aside: 650.95, left: 2699.05, inBusiness: 699.05, hours: 70, perHour: 47.857, homeOut: 4650, homeIn: 3800, afterAll: 1849.05 };
  for (const k in m) near(o.month[k], m[k], k);
  near(o.months[10].afterAll, 3810.01, "november"); near(o.plan.net, 10458.1, "net");
  assert.equal(o.steady, "כן, שלושה חודשים ברצף");
  assert.deepEqual([o.need.withOther, o.need.alone], [2500, 7000]);
  near(o.overhead, 14.1566, "overhead"); near(o.hourToLive, 126.5, "an hour to live from");
  near(o.cushion, 0.994, "cushion");
  assert.deepEqual(o.packs.map(p => [Math.round(p.perHour), p.least, p.ok]), [[136, 1370, true], [66, 4030, false], [173, 920, true]]);
  assert.deepEqual(o.clients.map(c => [c.paid, c.costs, c.hours, c.perHour, c.state]), [[9000, 1800, 90, 80, "check"], [5400, 0, 36, 150, "fine"], [5000, 0, 40, 125, "fine"]]);
  assert.deepEqual(o.checks.map(c => c.ok), [true, true, false, true, false, true]);
  near(o.checks[3].value, 0.4639, "one client"); assert.equal(o.checks[5].value, 1500);
  near(o.waiting.reduce((s, w) => s + w.wait, 0), 1760.9, "waiting"); assert.equal(o.owedTotal, 2500);
  assert.equal(o.next.id, "late"); assert.match(o.next.line, /2,500/);
  const p = split(3000, o.plan, "free");
  [[p.vat, 0], [p.costs, 736.69], [p.ni, 204.28], [p.tax, 0], [p.pension, 100.72], [p.study, 101.85], [p.yours, 1856.47]].forEach(([a, b], i) => near(a, b, `split ${i}`));
});

test("a registered business: VAT is taken out first and is never counted as income", () => {
  const b = { ...noBooks, settings: { kind: "reg" }, income: [{ id: "1", what: "א", sum: 1000, date: "2026-12-01" }], costs: [{ id: "2", kind: "ציוד", what: "", sum: 100, vat: 18, date: "2026-12-02" }] };
  const o = overview(b, "2026-12", "2026-12-24");
  assert.equal(o.month.income, 1000); near(o.month.vat, 162, "vat");
  const p = split(1180, o.plan, "reg");
  near(p.vat, 180, "vat in a payment"); near(Object.values(p).reduce((a, x) => a + x, 0), 1180, "sum");
});

test("the next step, from an empty start", () => {
  const next = (b, today = "2026-12-24") => overview({ ...noBooks, ...b }, "2026-12", today).next.id;
  const paid = [{ id: "1", what: "א", sum: 1000, date: "2026-12-01" }];
  assert.equal(next({}), "kind");
  assert.equal(next({ settings: { kind: "free" } }), "first");
  assert.equal(next({ settings: { kind: "none" }, income: paid }), "file");
  assert.equal(next({ settings: { kind: "free" }, income: [{ ...paid[0], sum: 130000 }] }), "ceiling");
  assert.equal(next({ settings: { kind: "reg" }, income: [{ ...paid[0], sum: 130000 }] }), "fine");
  assert.equal(next({ settings: { kind: "free" }, owed: [{ ...paid[0], date: "2026-12-30" }] }), "fine");
  const o = overview(noBooks, "2026-12", "2026-12-24");
  assert.ok(o.empty && o.checks.every(c => c.ok === undefined) && !JSON.stringify(o).includes("NaN"));
  assert.ok(!JSON.stringify(overview({ ...noBooks, costs: [{ id: "1", kind: "אחר", what: "", sum: 50, date: "2026-12-01" }] }, "2026-12", "2026-12-24"), (k, v) => (Number.isNaN(v) ? "NaN" : v)).includes("NaN"));
});

test("a first payment in December is not charged for a whole year", () => {
  const first = { ...noBooks, settings: { kind: "free" }, income: [{ id: "1", what: "א", sum: 3000, date: "2026-12-24" }] };
  near(overview(first, "2026-12", "2026-12-24").plan.ni, 265.03, "one month");
  near(overview({ ...first, settings: { kind: "free", opened: "before" } }, "2026-12", "2026-12-24").plan.ni, 3180.41, "the whole year");
});

test("home costs too high for the table say so instead of a made-up number", () => {
  assert.equal(mustBring(100000, 0, {}, 0), undefined);
});

test("a campaign has the same result in the quick check", () => {
  for (const k of example.campaigns) near(campaignLeft(k), checkCampaign(k).left, k.name);
});

test("what a person types", () => {
  assert.deepEqual(["1,200", "₪ 50", "4.5%", "", "אלף", "-5"].map(readNumber), [1200, 50, 4.5, undefined, undefined, undefined]);
  assert.deepEqual(["24.12.2026", "3/1/27", "5.12", "31.2.2026", "מחר"].map(v => readDay(v, "2026-12-24")), ["2026-12-24", "2027-01-03", "2026-12-05", undefined, undefined]);
});

test("every screen with pension numbers says that they wait for verification", () => {
  const read = f => readFileSync(new URL(`../mobile/src/${f}`, import.meta.url), "utf8");
  assert.match(read("data/finance.ts"), /מספרי הפנסיה וקרן ההשתלמות[^.]*מחכים לאימות/);
  for (const f of ["screens/finance.tsx", "screens/finance-settings.tsx"]) assert.match(read(f), /\{unverified\}/, f);
});

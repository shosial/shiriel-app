// The campaign check on the phone (mobile/src/data/campaign-check.ts): a clear answer from the user's own numbers only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkCampaign } from "../mobile/src/data/campaign-check.ts";

const check = (spent, leads, closed, income, service, running = true) => checkCampaign({ spent, leads, closed, income, service, running });

test("says what is missing instead of guessing", () => {
  assert.equal(check().state, "missing");
  assert.equal(check(600, 20).state, "missing");
  assert.equal(check(600, 20, 2).state, "missing");       // sold, but for how much?
  assert.equal(check(600, 2, 5, 900).state, "missing");   // more clients than leads
});

test("no leads, or leads that did not close, is a change and not a budget raise", () => {
  assert.equal(check(400, 0, 0).state, "change");
  const r = check(400, 8, 0);
  assert.equal(r.state, "change"); assert.equal(r.perLead, 50); assert.equal(r.left, -400);
});

test("a loss stops, few clients wait, a real profit may grow", () => {
  const loss = check(800, 12, 2, 500);
  assert.equal(loss.state, "stop"); assert.equal(loss.left, -300);
  assert.equal(check(800, 12, 2, 500, 0, false).title, "הסתיים בהפסד");
  assert.equal(check(600, 24, 1, 2500).state, "keep");
  const good = check(1500, 40, 6, 4800, 1200);
  assert.equal(good.state, "grow"); assert.equal(good.left, 2100); assert.equal(good.perClient, 250); assert.equal(good.most, 600);
  // the service cost can turn a profit into a loss
  assert.equal(check(1500, 40, 6, 4800, 3600).state, "stop");
});

// The form of address (chosen by Shiriel, 26.12.2026): every user picks feminine, masculine or "no difference", and the whole app follows.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { addressRule, general, resolve } from "../src/agents/address.js";
import { agents, systemPrompt } from "../src/agents/agents.js";
import { strategyPrompt, builder } from "../src/agents/strategy.js";
import { loadDomains, loadGuides } from "../src/agents/knowledge.js";

const src = new URL("../mobile/src/", import.meta.url).pathname;
const files = (dir, ext) => fs.readdirSync(path.join(src, dir), { recursive: true, withFileTypes: true })
  .filter(e => e.isFile() && ext.test(e.name)).map(e => path.join(e.parentPath, e.name));
const code = ["app", "components", "data", "screens"].flatMap(d => files(d, /\.tsx?$/));
const content = files("content", /\.json$/).filter(f => !/content\/(media|tools)\//.test(f));
const name = f => path.relative(src, f);
const hebrew = /[א-ת]/;

test("the three forms: feminine, masculine, and the wording for everyone", async () => {
  const t = "[בחרי|בחר|בוחרים] שיעור, והוא נשמר [אצלך|אצלכם]";
  assert.equal(resolve(t, "f"), "בחרי שיעור, והוא נשמר אצלך");
  assert.equal(resolve(t, "m"), "בחר שיעור, והוא נשמר אצלך");
  assert.equal(resolve(t), "בוחרים שיעור, והוא נשמר אצלכם");
  assert.equal(resolve("היי [שם], ראיתי [משהו]"), "היי [שם], ראיתי [משהו]", "a blank to fill is not a form");
  // the app and the server choose in the same way
  const app = fs.readFileSync(path.join(src, "data/address.ts"), "utf8");
  assert.ok(app.includes(String.raw`/\[([^[\]|]+(?:\|[^[\]|]+){1,2})\]/g`));
});

test("every text with forms is whole: two or three parts, no empty one, no form inside a form", () => {
  let count = 0;
  for (const f of [...code, ...content]) {
    for (const line of fs.readFileSync(f, "utf8").split("\n")) {
      if (/^\s*(\/\/|\{\/\*)/.test(line)) continue;
      for (const [, inside] of line.matchAll(/\[([^[\]]*[א-ת][^[\]]*\|[^[\]]*)\]/g)) {
        const parts = inside.split("|");
        assert.ok(parts.length <= 3 && parts.every(p => p.trim() && hebrew.test(p)), `${name(f)}: [${inside}]`);
        // same spacing and the same "and" at the start of every form, or the sentence around it breaks
        for (const p of parts) assert.equal(p, p.trim(), `${name(f)}: [${inside}]`);
        count++;
      }
      // what is left after choosing has no stray bar
      if (hebrew.test(line) && !line.includes(".test(")) assert.doesNotMatch(resolve(line), /[א-ת]\|[א-ת]/, `${name(f)}: ${line.trim().slice(0, 120)}`);
    }
  }
  assert.ok(count > 1500, `only ${count}`);
});

test("the recordings stay as recorded: the reading text is the same words with forms", () => {
  let read = 0;
  for (const f of content) {
    const d = JSON.parse(fs.readFileSync(f, "utf8"));
    for (const l of d.lessons ?? (Array.isArray(d.chapters) ? [d] : [])) for (const ch of l.chapters) {
      for (const [spoken, forReading] of [["say", "read"], ["audioOnly", "audioRead"]]) {
        if (ch[spoken]) assert.equal(resolve(ch[spoken]), ch[spoken], `${l.id}: "${spoken}" is what was recorded, without forms`);
        if (ch[forReading]) { read++; assert.equal(resolve(ch[forReading]), ch[spoken], `${l.id}: "${ch.title}"`); }
      }
    }
  }
  assert.ok(read > 100, `only ${read}`);
});

test("every screen takes Text from components/text.tsx, so no text skips the choice", () => {
  for (const f of code.filter(f => f.endsWith(".tsx") && !f.endsWith("components/text.tsx"))) {
    for (const [, names] of fs.readFileSync(f, "utf8").matchAll(/import \{([^}]*)\} from "react-native"/g)) {
      assert.ok(!names.split(",").some(n => /^(Text|TextInput)\b/.test(n.trim())), name(f));
    }
  }
});

test("a text that leaves the screen goes out in the chosen form", () => {
  for (const f of code) {
    const t = fs.readFileSync(f, "utf8");
    if (t.includes("wa.me/")) assert.equal(name(f), "data/whatsapp.ts", "WhatsApp links are made in one place");
  }
  assert.match(fs.readFileSync(path.join(src, "data/whatsapp.ts"), "utf8"), /encodeURIComponent\(say\(text\)\)/);
  assert.match(fs.readFileSync(path.join(src, "components/copy.tsx"), "utf8"), /say\(raw\)/);
  assert.match(fs.readFileSync(path.join(src, "screens/templates.tsx"), "utf8"), /useState\(say\(/);
});

test("messages to clients: with no choice they are not in the masculine", () => {
  const t = fs.readFileSync(path.join(src, "data/client-system.ts"), "utf8");
  assert.match(t, /אני מצרפת/);
  assert.doesNotMatch(resolve(t.replace(/\/\/.*$/gm, "")), /(^|[^א-ת])(מצרף|מבין|מציע|רוצה)(?![א-ת])/);
});

test("Shiriel's own wording is not touched: how it works, and the business finder", () => {
  for (const f of ["components/own-business.tsx", "data/finder.ts"]) assert.doesNotMatch(fs.readFileSync(path.join(src, f), "utf8"), /\[[א-ת][^[\]]*\|/, f);
});

test("the agents read the wording for everyone, and speak in the chosen form", () => {
  for (const x of [...loadDomains().values(), ...loadGuides()]) assert.deepEqual(general(x), x);
  for (const a of agents) assert.equal(resolve(systemPrompt(a.id)), systemPrompt(a.id), a.id);
  assert.match(systemPrompt("assistant"), /לשון כללית/);
  assert.match(systemPrompt("assistant", "f"), /בלשון נקבה/);
  assert.match(systemPrompt("assistant", "m"), /בלשון זכר/);
  assert.throws(() => addressRule("x"));
  const answers = Object.fromEntries(builder.questions.map(q => [q.key, "תשובה"]));
  assert.match(strategyPrompt("clarify", { answers, address: "f" }).system, /בלשון נקבה/);
  assert.match(strategyPrompt("clarify", { answers }).system, /מתאים לנשים ולגברים/);
  assert.throws(() => strategyPrompt("clarify", { answers, address: "כתבי מה שבא לך" }));
});

test("it is asked on the first entry, can be changed in Settings, and starts over with the rest", () => {
  const read = f => fs.readFileSync(path.join(src, f), "utf8");
  assert.match(read("screens/onboarding.tsx"), /<AddressChoice \/>/);
  assert.match(read("screens/settings.tsx"), /<AddressChoice \/>/);
  assert.match(read("screens/settings.tsx"), /address\.reset\(\)/);
  assert.match(read("data/address.ts"), /createStore<\{ form: Address \}>\("address", \{ form: "n" \}\)/, "no choice = no difference");
});

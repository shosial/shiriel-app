// The material the AI agents may answer from: the course content files (mobile/src/content/*.json), the same
// files the app shows as lessons. Nothing else goes into an agent's prompt, so an agent can only know what
// Shiriel's material says. Each piece keeps its place ("lesson X, chapter Y") so answers can show where they
// come from.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { general } from "./address.js";

export const contentDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "mobile", "src", "content");

let cache;
export function loadDomains() {
  if (!cache) {
    cache = new Map();
    for (const f of readdirSync(contentDir).filter(f => f.endsWith(".json")).sort()) {
      const d = general(JSON.parse(readFileSync(path.join(contentDir, f), "utf8")));
      cache.set(d.id, d);
    }
  }
  return cache;
}

// one area as plain text: the summary, then every lesson with its chapters, quiz explanations and task
export function domainText(d) {
  const out = [`# ${d.title} (קורס: ${d.course}, עודכן ${d.updated})`, "", `## סיכום`, d.summary.line, ...d.summary.points.map(p => `- ${p}`)];
  for (const l of d.lessons) {
    out.push("", `## שיעור ${l.number}: ${l.title}`, l.teaser);
    l.chapters.forEach((ch, i) => {
      out.push("", `### פרק ${i + 1}: ${ch.title}`, ...ch.slide.map(s => `- ${s}`), ch.say);
    });
    const facts = l.quiz.map(q => `- ${q.q} → ${q.why}`);
    out.push("", "### נקודות לבדיקה", ...facts, "", `### המשימה להיום: ${l.task.text}`, l.task.why);
  }
  return out.join("\n");
}

// the written guides and checklists (mobile/src/content/guides/*.json); each belongs to one area by its "domain"
let guideCache;
export function loadGuides() {
  if (!guideCache) {
    const dir = path.join(contentDir, "guides");
    guideCache = readdirSync(dir).filter(f => f.endsWith(".json")).sort()
      .map(f => general(JSON.parse(readFileSync(path.join(dir, f), "utf8"))));
  }
  return guideCache;
}

export function guideText(g) {
  const out = ["", `## מדריך: ${g.title} (עודכן ${g.updated})`, g.intro];
  for (const s of g.sections) {
    out.push("", `### ${s.title}`, ...(s.intro ? [s.intro] : []), ...s.items.map(i => `- ${i}`), ...(s.tip ? [`טיפ: ${s.tip}`] : []));
  }
  return out.join("\n");
}

// the material for a list of areas, each in its own tagged block, with the area's guides at the end
export function material(domainIds) {
  const all = loadDomains();
  return domainIds.map(id => {
    const d = all.get(id);
    if (!d) throw new Error(`unknown content area: ${id}`);
    const guides = loadGuides().filter(g => g.domain === d.id).map(guideText).join("\n");
    return `<material area="${d.id}">\n${domainText(d)}${guides}\n</material>`;
  }).join("\n\n");
}

// the Claude tools (content/tools/claude-tools.json): each has its prompt, the lesson that teaches it, and its areas
export function loadTools() {
  return JSON.parse(readFileSync(path.join(contentDir, "tools", "claude-tools.json"), "utf8")).tools;
}

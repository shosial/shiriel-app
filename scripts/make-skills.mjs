// Writes the Claude tools (mobile/src/content/tools/claude-tools.json) as skills: docs/skills/<name>/SKILL.md,
// one folder per tool, ready to zip and upload in Claude (Customize > Skills, "create and edit files" on, Dec 2026).
// The JSON is the one source: the app shows the same prompt, and the agents use it (src/agents/agents.js).
// Run: node scripts/make-skills.mjs   (test/agents.test.js fails when the files are out of date)
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTools } from "../src/agents/knowledge.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const skillsDir = path.join(root, "docs", "skills");

export function skillFile(t) {
  return [
    "---",
    `name: ${t.name}`,
    `description: ${JSON.stringify(`${t.title}. ${t.when}.`)}`,
    "---",
    "",
    `# ${t.title}`,
    "",
    `${t.line}.`,
    "",
    "## מה המשתמש מביא",
    ...t.bring.map(b => `- ${b}`),
    "אם משהו חסר, לבקש אותו לפני שמתחילים, או לעבוד עם מה שיש ולומר מה חסר.",
    "",
    "## מה מקבלים",
    t.output,
    "",
    "## ההוראות",
    t.prompt,
    "",
    "---",
    "מתוך האפליקציה Si שיווק חכם של שיריאל תורג'מן.",
    "",
  ].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const t of loadTools()) {
    mkdirSync(path.join(skillsDir, t.name), { recursive: true });
    writeFileSync(path.join(skillsDir, t.name, "SKILL.md"), skillFile(t));
    console.log(`docs/skills/${t.name}/SKILL.md`);
  }
}

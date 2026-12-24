// "סוכני Si" (24.12.2026, until then "כלים עם Claude"): each agent does one job from what the user brings. The model behind
// them is never named in the app. The same file feeds the server's agents (src/agents/agents.js, toolPrompt) and the
// skill files (scripts/make-skills.mjs), so its path keeps the old name.
import data from "@/content/tools/claude-tools.json";

export type SiAgent = {
  id: string; name: string; title: string; line: string; lessonId: string; areas: string[];
  when: string; bring: string[]; output: string; prompt: string;
};

export const siAgents = data.tools as SiAgent[];
export const findSiAgent = (id: string) => siAgents.find(t => t.id === id);

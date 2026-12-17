// "כלים עם Claude" (16.12.2026): ready prompts a student copies into Claude, or uploads as a skill. The same file
// feeds the in-app agents (src/agents/agents.js, toolPrompt) and the skill files (scripts/make-skills.mjs).
import data from "@/content/tools/claude-tools.json";

export type ClaudeTool = {
  id: string; name: string; title: string; line: string; lessonId: string; areas: string[];
  when: string; bring: string[]; output: string; prompt: string;
};

export const claudeTools = data.tools as ClaudeTool[];
export const findClaudeTool = (id: string) => claudeTools.find(t => t.id === id);

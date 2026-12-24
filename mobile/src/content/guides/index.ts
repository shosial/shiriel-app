// Guides and checklists: short written references next to the lessons (a filming-day checklist, editing guides,
// ManyChat). One JSON file per guide; the screen at /guide/<id> shows the sections, and "check" sections get
// boxes to tick. "open" is the tool in the app that goes with the guide. Like the lessons, the AI agents can read the same text.
import type { OpenTool } from "@/data/lessons";
import filmingDay from "./filming-day.json";
import editingInspiration from "./editing-inspiration.json";
import editingAi from "./editing-ai.json";
import editingCapcut from "./editing-capcut.json";
import manychat from "./manychat.json";
import manychatNext from "../next/manychat.json";
import { botsOpen } from "@/data/held";

export type GuideSection = { title: string; intro?: string; items: string[]; check?: boolean; tip?: string };
export type Guide = {
  id: string; kind: "guide" | "checklist"; domain: string; title: string; line: string; minutes: number; level: string;
  updated: string; intro: string; sections: GuideSection[]; sources: { title: string; url: string }[]; open?: OpenTool;
};

export const guides = [filmingDay, editingInspiration, editingAi, editingCapcut, botsOpen ? manychatNext : manychat] as Guide[];
export const findGuide = (id?: string) => guides.find(g => g.id === id);

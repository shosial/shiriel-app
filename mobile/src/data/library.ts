// The library: everything to learn in one place (courses, guides, workshops, templates), sample data for the demo.
// Each item has a cover (assets/covers, drawn by scripts/make-covers.mjs until Shiriel's real ones arrive),
// a kind, a length, a level and the package that opens it.
import type { PlanId } from "./plans";
import { courseLessons, domains } from "@/content";
import { guides } from "@/content/guides";
import { createStore } from "./store";
import { useUser } from "./user";
import { useLessonsDone } from "./mine";

export type Kind = "course" | "guide" | "workshop" | "template";
export const kindLabel: Record<Kind, string> = { course: "קורס", guide: "מדריך", workshop: "סדנה", template: "תבנית" };

export type Item = {
  id: string; kind: Kind; title: string; line: string; minutes: number; level: string; plan: PlanId;
  cover: number; lessonId?: string; guideId?: string; progress?: number; saved?: boolean; done?: boolean; updated: string;
};

export const items: Item[] = [
  // the first lesson that is a real video (src/content/media), first in "continue" and in the library
  { id: "i0", kind: "course", title: "שיחת היכרות שהופכת ללקוח", line: "סרטון חדש: איך מנהלים שיחת היכרות בלי לשכנע, ואיך אומרים מחיר בביטחון", minutes: 2, level: "מתחילים", plan: "base",
    cover: require("../../assets/lessons/sales-1/cover.jpg"), lessonId: "sales-1", progress: 0, updated: "14.12.26" },
  { id: "i1", kind: "course", title: "ההודעה הראשונה שפותחת שיחה", line: "איך כותבים לעסק שלא מכיר אותך, בלי להישמע כמו ספאם", minutes: 8, level: "מתחילים", plan: "base",
    cover: require("../../assets/covers/first-message.jpg"), lessonId: "l8", progress: 0.55, updated: "26.11.26" },
  { id: "i2", kind: "guide", title: "מה עונים כשמבקשים מחיר", line: "שלוש תשובות שמחזירות את השיחה לערך, לא למחיר", minutes: 7, level: "מתחילים", plan: "base",
    cover: require("../../assets/covers/price-quote.jpg"), lessonId: "l9", saved: true, updated: "02.12.26" },
  { id: "i3", kind: "guide", title: "מעקב בלי להציק", line: "יום 1, יום 3, יום 7: מתי כותבים שוב ומה", minutes: 6, level: "מתחילים", plan: "base",
    cover: require("../../assets/covers/follow-up.jpg"), lessonId: "l10", updated: "02.12.26" },
  { id: "i4", kind: "workshop", title: "רילס מאחורי הקלעים, עם הפנים שלך", line: "צילום בטלפון, בלי מצלמה מקצועית, גם אם זו הפעם הראשונה", minutes: 24, level: "כל הרמות", plan: "base",
    cover: require("../../assets/covers/reels.jpg"), saved: true, done: true, updated: "18.11.26" },
  { id: "i5", kind: "template", title: "לוח תוכן לחודש", line: "תבנית מוכנה: 12 פוסטים, 4 רילס, מה עולה מתי", minutes: 10, level: "כל הרמות", plan: "base",
    cover: require("../../assets/covers/content-calendar.jpg"), updated: "01.12.26" },
  { id: "i6", kind: "course", title: "הקמפיין הראשון במטא", line: "תקציב קטן, קהל קרוב, ומודעה שמביאה הודעות", minutes: 42, level: "מתקדמים", plan: "base",
    cover: require("../../assets/covers/first-campaign.jpg"), updated: "05.12.26" },
  ...guideItems(),
  ...courseItems(),
];

// the written guides and checklists (src/content/guides), open in every package, opening at /guide/<id>
function guideItems(): Item[] {
  const covers: Record<string, number> = {
    filming: require("../../assets/covers/reels.jpg"),
    editing: require("../../assets/covers/editing.jpg"),
    organic: require("../../assets/covers/content-writing.jpg"),
  };
  return guides.map(g => ({
    id: `g-${g.id}`, kind: "guide" as const, title: g.title, line: g.line, minutes: g.minutes, level: g.level, plan: "base" as const,
    cover: covers[g.domain] ?? covers.editing, guideId: g.id, updated: g.updated.slice(8, 10) + "." + g.updated.slice(5, 7) + "." + g.updated.slice(2, 4),
  }));
}

// one course per area of the course content (src/content), opening on its first lesson
function courseItems(): Item[] {
  const covers: Record<string, number> = {
    "business-setup": require("../../assets/covers/business-setup.jpg"),
    strategy: require("../../assets/covers/strategy.jpg"),
    organic: require("../../assets/covers/reels.jpg"),
    sales: require("../../assets/covers/sales-call.jpg"),
    paid: require("../../assets/covers/first-campaign.jpg"),
    management: require("../../assets/covers/pricing.jpg"),
    "finance": require("../../assets/covers/finance.jpg"),
    "sales-psychology": require("../../assets/covers/sales-psychology.jpg"),
    "client-psychology": require("../../assets/covers/client-psychology.jpg"),
    "packages": require("../../assets/covers/packages.jpg"),
    "ai-marketing": require("../../assets/covers/ai-marketing.jpg"),
    "ugc": require("../../assets/covers/ugc.jpg"),
    "editing": require("../../assets/covers/editing.jpg"),
    "acquisition": require("../../assets/covers/acquisition.jpg"),
    "copywriting": require("../../assets/covers/copywriting.jpg"),
    "content-writing": require("../../assets/covers/content-writing.jpg"),
    "basics": require("../../assets/covers/basics.jpg"),
    "client-work": require("../../assets/covers/client-work.jpg"),
    "mindset": require("../../assets/covers/mindset.jpg"),
    "filming": require("../../assets/covers/reels.jpg"),
    "ai-talk": require("../../assets/covers/ai-marketing.jpg"),
    "ai-life": require("../../assets/covers/mindset.jpg"),
    "systems": require("../../assets/covers/ai-marketing.jpg"),
    "claude-tools": require("../../assets/covers/ai-marketing.jpg"),
  };
  return domains.map(d => {
    const ls = courseLessons.filter(l => l.courseId === d.id);
    const sec = ls.reduce((a, l) => a + l.chapters.reduce((b, ch) => b + ch.video, 0), 0);
    return {
      id: `c-${d.id}`, kind: "course" as const, title: d.course, line: d.summary.line, minutes: Math.max(1, Math.round(sec / 60)),
      level: "מתחילים", plan: "base" as PlanId, cover: covers[d.id], lessonId: ls[0]?.id, updated: "14.12.26",
    };
  });
}

export const libraryCount = 90;

// what this user has started, saved and finished; the marks in the list above belong to the sample student
export function useItems(): Item[] {
  const { sample } = useUser();
  const saved = marks.useStore().saved;
  const done = useLessonsDone();
  if (sample) return items;
  // the sample courses at the top of the list have no real lesson behind them, so they stay in the sample only
  return items.filter(i => i.guideId || i.id.startsWith("c-")).map(i => ({ ...i, progress: undefined, saved: saved.includes(i.id), done: !!i.lessonId && done.includes(i.lessonId) }));
}
const marks = createStore<{ saved: string[] }>("saved", { saved: [] });
export const toggleSaved = (id: string) => {
  const { saved } = marks.get();
  marks.set({ saved: saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id] });
};

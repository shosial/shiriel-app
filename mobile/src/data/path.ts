// The personal path is built from four short answers (24.12.2026): where they start, what is most stuck now,
// how much time there is in a day, and the goal in their own words. "edit" opens the same questions again.
import { createStore } from "./store";
import { useUser } from "./user";

export type Start = "zero" | "learned" | "clients";
export type Stuck = "begin" | "reach" | "price" | "camera" | "tools";
export type PathAnswers = { goal: string; start: Start; stuck: Stuck; minutes: number };

export const startOptions: { key: Start; label: string; line: string }[] = [
  { key: "zero", label: "מתחילים מאפס", line: "עוד לא למדתי ועוד אין לקוחות" },
  { key: "learned", label: "כבר למדתי", line: "יש ידע, ועוד אין לקוחות קבועים" },
  { key: "clients", label: "כבר יש לקוחות", line: "עובדים עם לקוח אחד לפחות, ורוצים לגדול" },
];
// lessonId: the lesson that comes first in the path because of this answer
export const stuckOptions: { key: Stuck; label: string; lessonId: string }[] = [
  { key: "begin", label: "לא ברור מאיפה מתחילים", lessonId: "mindset-3" },
  { key: "reach", label: "לפנות לעסקים ולהביא לקוחות", lessonId: "acquisition-2" },
  { key: "price", label: "לדבר על מחיר", lessonId: "sales-psychology-3" },
  { key: "camera", label: "להופיע מול מצלמה", lessonId: "mindset-1" },
  { key: "tools", label: "הטכנולוגיה והכלים", lessonId: "ai-marketing-3" },
];
export const minuteOptions = [15, 30, 60, 120];
export const goalExamples = [
  "₪10,000 בחודש מניהול סושיאל",
  "3 לקוחות קבועים עד הקיץ",
  "לעזוב את העבודה ולעבוד מהבית",
];

export const emptyAnswers: PathAnswers = { goal: "", start: "zero", stuck: "begin", minutes: 30 };
// the sample student's answers (Settings > נתוני דוגמה)
const sampleAnswers: PathAnswers = {
  goal: "להגיע ל-₪10,000 בחודש מניהול סושיאל לעסקים קטנים, ולעזוב את העבודה במשרד עד הקיץ",
  start: "clients", stuck: "reach", minutes: 60,
};

export const path = createStore<PathAnswers>("path", emptyAnswers);
export function usePath(): PathAnswers {
  const own = path.useStore();
  return useUser().sample ? sampleAnswers : own;
}

export const startLabel = (k: Start) => startOptions.find(o => o.key === k)!.label;
export const stuckOption = (k: Stuck) => stuckOptions.find(o => o.key === k)!;
// stages (from 0) that are optional for a later start: the hands are known already, the head is not (24.12.2026)
export const optionalStages: Record<Start, number[]> = { zero: [], learned: [4, 5], clients: [0, 4, 5, 6] };
export const firstStage: Record<Start, number> = { zero: 0, learned: 0, clients: 1 };

// a rough estimate only: about 60 hours of work in the whole path, five days a week, less for a later start
export const weeksAt = (minutes: number, start: Start) =>
  Math.max(4, Math.round((60 * (1 - optionalStages[start].length / 10)) / ((minutes * 5) / 60)));

// the monthly sum inside the goal, when one was written ("₪10,000 בחודש")
export const goalSum = (goal: string) => {
  const m = goal.match(/\d{1,3}(?:,\d{3})+|\d{4,}/);
  return m ? Number(m[0].replace(/,/g, "")) : undefined;
};

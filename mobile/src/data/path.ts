// The personal path is built from four short answers (24.12.2026): where they start, what is most stuck now,
// how much time there is in a day, and the goal in their own words. "edit" opens the same questions again.
import { createStore } from "./store";
import { useUser } from "./user";

export type Start = "zero" | "learned" | "clients";
export type Stuck = "begin" | "content" | "reach" | "price" | "camera" | "tools";
export type PathAnswers = { goal: string; start: Start; stuck: Stuck; minutes: number };

export const startOptions: { key: Start; label: string; line: string }[] = [
  { key: "zero", label: "מתחילים מאפס", line: "העסק עוד לא קיים, ועוד אין לקוחות" },
  { key: "learned", label: "כבר למדתי", line: "יש ידע, ועוד אין לקוחות קבועים" },
  { key: "clients", label: "כבר יש לקוחות", line: "עובדים עם לקוח אחד לפחות, ורוצים לגדול" },
];
// What is most stuck decides the first task, and why it is the first (24.12.2026). The answer goes to the root of what is
// stuck and not to its technique: content that is stuck starts with whom it talks to. After it the ten stages go on in order.
// later: the same answer from someone who already learned or works with clients. stage: from 0, never optional for them.
type First = { lessonId: string; why: string };
export const stuckOptions: { key: Stuck; label: string; first: First; later?: First; stage?: number }[] = [
  { key: "begin", label: "לא ברור מאיפה מתחילים", first: { lessonId: "mindset-3", why: "קודם מבינים מה התפקיד שלך מול בעל עסק. משם כל השאר מסתדר." } },
  { key: "content", label: "התוכן שלי לא מביא פניות", stage: 4, first: { lessonId: "strategy-1", why: "תוכן נתקע לרוב כי לא ברור למי מדברים. [התחילי|התחל|מתחילים] משם." },
    later: { lessonId: "organic-6", why: "לפני שמצלמים עוד, [תמצאי|תמצא|מוצאים] באיזה שלב אנשים הולכים לאיבוד." } },
  { key: "reach", label: "לפנות לעסקים ולהביא לקוחות", first: { lessonId: "strategy-2", why: "קל יותר לפנות כשיש משפט אחד שמסביר מה מציעים." },
    later: { lessonId: "acquisition-2", why: "[התחילי|התחל|מתחילים] מהודעה אחת שאפשר לשלוח כבר היום." } },
  { key: "price", label: "לדבר על מחיר", first: { lessonId: "sales-psychology-3", why: "קל יותר לומר מחיר כשיודעים כמה זה שווה לעסק." } },
  { key: "camera", label: "להופיע מול מצלמה", stage: 5, first: { lessonId: "mindset-1", why: "בלי חשיפה קשה לבנות עסק יציב, אז [אל תחכי|אל תחכה|לא מחכים] לביטחון. [התחילי|התחל|מתחילים] מסטורי אחד קטן." } },
  { key: "tools", label: "הטכנולוגיה והכלים", first: { lessonId: "ai-marketing-3", why: "קודם רואים מה הכלים באמת יודעים לעשות, ומה לא." } },
];
export const minuteOptions = [15, 30, 60, 120];
export const goalExamples = [
  "₪10,000 בחודש מהעסק שלי",
  "3 לקוחות קבועים",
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
export const firstTask = (a: PathAnswers): First => { const o = stuckOption(a.stuck); return (a.start !== "zero" && o.later) || o.first; };
// stages (from 0) that are optional for a later start: the hands are known already, the head is not (24.12.2026)
const knownStages: Record<Start, number[]> = { zero: [], learned: [4, 5], clients: [0, 4, 5, 6] };
export const optionalStages = (a: PathAnswers) => knownStages[a.start].filter(i => i !== stuckOption(a.stuck).stage);
export const firstStage: Record<Start, number> = { zero: 0, learned: 0, clients: 1 };

// a rough estimate only: about 60 hours of work in the whole path, five days a week, less for a later start
export const weeksAt = (a: PathAnswers) =>
  Math.max(4, Math.round((60 * (1 - optionalStages(a).length / 10)) / ((a.minutes * 5) / 60)));

// the monthly sum inside the goal, when one was written ("₪10,000 בחודש")
export const goalSum = (goal: string) => {
  const m = goal.match(/\d{1,3}(?:,\d{3})+|\d{4,}/);
  return m ? Number(m[0].replace(/,/g, "")) : undefined;
};

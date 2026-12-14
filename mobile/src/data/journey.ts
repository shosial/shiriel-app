// The student's journey (14.12.2026): one path from zero to a business, in stages, like a game map.
// Each stage has lessons, tasks and one milestone at its end. The current stage is open, the next ones wait.
// Stage names and contents are a first proposal: Shiriel will set the real ones from her method.
// Every stage is open in every package (base included): packages differ only in human/community features.
// Sample data for the demo; the real app loads the user's place on the path from the server.
import type { PlanId } from "./plans";

export type StepKind = "lesson" | "task" | "milestone";
export type JourneyStep = { id: string; kind: StepKind; title: string; done?: boolean; lessonId?: string; minutes?: number };
export type Stage = { id: string; title: string; promise: string; plan: PlanId; steps: JourneyStep[] };

export const stages: Stage[] = [
  { id: "j1", title: "היסודות", promise: "מה מציעים, למי, ובכמה", plan: "base", steps: [
    { id: "j1a", kind: "lesson", title: "מה זה שיווק לעסקים קטנים", done: true },
    { id: "j1b", kind: "task", title: "לבחור תחום ראשון", done: true },
    { id: "j1m", kind: "milestone", title: "יש לי כיוון", done: true },
  ] },
  { id: "j2", title: "העמוד שלי מוכן", promise: "פרופיל, תיק עבודות וסטורי ראשון", plan: "base", steps: [
    { id: "j2a", kind: "lesson", title: "פרופיל שמוכר בשבילך", done: true },
    { id: "j2b", kind: "task", title: "3 עבודות לדוגמה", done: true },
    { id: "j2m", kind: "milestone", title: "העמוד באוויר", done: true },
  ] },
  { id: "j3", title: "הלקוח הראשון", promise: "הודעות ראשונות, שיחה, סגירה", plan: "base", steps: [
    { id: "j3a", kind: "lesson", title: "איך מוצאים עסקים לפנות אליהם", done: true },
    { id: "j3b", kind: "task", title: "5 הודעות ראשונות", done: true },
    { id: "j3m", kind: "milestone", title: "הלקוח הראשון", done: true },
  ] },
  { id: "j4", title: "3 לקוחות קבועים", promise: "עוד שני לקוחות, ומעקב שלא מציק", plan: "base", steps: [
    { id: "j4a", kind: "lesson", title: "ההודעה הראשונה שפותחת שיחה", lessonId: "l8", minutes: 8, done: true },
    { id: "j4b", kind: "task", title: "הודעה לעסק אחד, לפי שלושת החלקים" },
    { id: "j4c", kind: "lesson", title: "מה עונים כשמבקשים מחיר", lessonId: "l9", minutes: 7 },
    { id: "j4d", kind: "lesson", title: "מעקב בלי להציק", lessonId: "l10", minutes: 6 },
    { id: "j4m", kind: "milestone", title: "3 לקוחות קבועים" },
  ] },
  { id: "j5", title: "₪10,000 בחודש", promise: "חבילות, מחירים וקמפיין ראשון", plan: "base", steps: [
    { id: "j5a", kind: "lesson", title: "לבנות חבילה שקל לקנות" },
    { id: "j5b", kind: "lesson", title: "להעלות מחיר בלי לאבד לקוחות" },
    { id: "j5m", kind: "milestone", title: "₪10,000 בחודש" },
  ] },
  { id: "j6", title: "צוות קטן ומערכות", promise: "להעביר עבודה הלאה ולשמור על האיכות", plan: "base", steps: [] },
  { id: "j7", title: "עסק שעובד בשבילך", promise: "האסטרטגיה שלך, ומערכות שמחזיקות את העסק", plan: "base", steps: [] },
];

export const currentStageIndex = stages.findIndex(s => s.steps.some(x => !x.done));

export const stageProgress = (s: Stage) => (s.steps.length ? s.steps.filter(x => x.done).length / s.steps.length : 0);

// milestones: seals that are earned along the way. `mark` is the short text on the seal.
export type Milestone = { id: string; title: string; mark: string; date?: string; hint: string };
export const milestones: Milestone[] = [
  { id: "m1", title: "ההודעה הראשונה", mark: "01", date: "02.11", hint: "שלחת הודעה ראשונה לעסק" },
  { id: "m2", title: "שיחת המכירה הראשונה", mark: "02", date: "06.11", hint: "דיברת עם לקוח ראשון" },
  { id: "m3", title: "הלקוח הראשון", mark: "03", date: "09.11", hint: "מישהו אמר כן" },
  { id: "m4", title: "₪1,000 הראשונים", mark: "1K", date: "12.11", hint: "הכסף הראשון מהעסק שלך" },
  { id: "m5", title: "7 ימים ברצף", mark: "7", date: "15.11", hint: "שבוע שלם בלי לוותר" },
  { id: "m6", title: "3 לקוחות קבועים", mark: "3", hint: "עוד לקוח אחד" },
  { id: "m7", title: "30 ימים ברצף", mark: "30", hint: "חודש של צעדים קטנים" },
  { id: "m8", title: "₪5,000 בחודש", mark: "5K", hint: "חצי מהיעד" },
  { id: "m9", title: "₪10,000 בחודש", mark: "10K", hint: "היעד הגדול" },
];

// the goal the user set when joining, and money by month (paid = marked as paid by the client)
export const goal = { monthly: 10000, by: "סוף מרץ", clients: 3 };
export const income = [
  { month: "יולי", short: "07", total: 0 },
  { month: "אוגוסט", short: "08", total: 0 },
  { month: "ספטמבר", short: "09", total: 0 },
  { month: "אוקטובר", short: "10", total: 1200 },
  { month: "נובמבר", short: "11", total: 6000, paid: 2800, current: true },
];

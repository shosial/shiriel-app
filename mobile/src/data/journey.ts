// The shapes of the student's journey, the milestones, and the sample student's goal and income. The ten stages themselves are
// in data/training.ts, and data/mine.ts builds each user's path from them.
import type { Href } from "expo-router";
import type { PlanId } from "./plans";

// practice: a decision exercise or the simulation (data/practice.ts). asset: a part of the portfolio (data/portfolio.ts)
export type StepKind = "lesson" | "task" | "milestone" | "practice" | "asset";
export const stepKind: Record<StepKind, string> = { lesson: "שיעור", task: "משימה", milestone: "ציון דרך", practice: "תרגול", asset: "לתיק" };
// first: why this is the first task of the path, from what the user said is stuck
export type JourneyStep = { id: string; kind: StepKind; title: string; done?: boolean; first?: string; lessonId?: string; minutes?: number; href?: Href };
export type Stage = { id: string; title: string; promise: string; own: string; plan: PlanId; optional?: boolean; steps: JourneyStep[] };

export const stageProgress = (s: Stage) => (s.steps.length ? s.steps.filter(x => x.done).length / s.steps.length : 0);

// milestones: seals that are earned along the way. `mark` is the short text on the seal.
export type Milestone = { id: string; title: string; mark: string; date?: string; hint: string };
export const milestones: Milestone[] = [
  { id: "m1", title: "ההודעה הראשונה", mark: "01", date: "02.11", hint: "שלחת הודעה ראשונה לעסק" },
  { id: "m2", title: "שיחת המכירה הראשונה", mark: "02", date: "06.11", hint: "דיברת עם לקוח ראשון" },
  { id: "m3", title: "הלקוח הראשון", mark: "03", date: "09.11", hint: "מישהו אמר כן" },
  { id: "m4", title: "₪1,000 הראשונים", mark: "1K", date: "12.11", hint: "הכסף הראשון מהעסק שלך" },
  { id: "m5", title: "שבוע ברצף", mark: "7", date: "15.11", hint: "שבוע שלם בלי לוותר" },
  { id: "m6", title: "3 לקוחות קבועים", mark: "3", hint: "עוד לקוח אחד" },
  { id: "m7", title: "30 ימים ברצף", mark: "30", hint: "חודש של צעדים קטנים" },
  { id: "m8", title: "₪5,000 בחודש", mark: "5K", hint: "חצי מהיעד" },
  { id: "m9", title: "₪10,000 בחודש", mark: "10K", hint: "ציון דרך להכנסה חודשית, לפי מה שנרשם בכסף שלי" },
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

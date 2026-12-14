// The personal learning path: the student writes where they want to get to, where they are today, how much time
// they have each week and what holds them back. The path (stages, steps, weekly time) is built from it.
// Demo: a small store with Maya's answers; "edit" opens the same questions again.
import { useSyncExternalStore } from "react";

export type PathAnswers = { goal: string; today: string; hours: number; worry: string };

let answers: PathAnswers = {
  goal: "להגיע ל-₪10,000 בחודש מניהול סושיאל לעסקים קטנים, ולעזוב את העבודה במשרד עד הקיץ",
  today: "יש לי לקוח אחד או שניים",
  hours: 5,
  worry: "לפנות לעסקים שלא מכירים אותי",
};
const listeners = new Set<() => void>();

export const path = {
  get: () => answers,
  set(next: PathAnswers) { answers = next; listeners.forEach(l => l()); },
};

export const usePath = () => useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, path.get, path.get);

export const goalExamples = [
  "₪10,000 בחודש מניהול סושיאל",
  "3 לקוחות קבועים עד הקיץ",
  "לעזוב את העבודה ולעבוד מהבית",
];
export const todayOptions = ["מתחילים מאפס", "יש לי לקוח אחד או שניים", "יש לי כמה לקוחות ואני רוצה לגדול"];
export const hourOptions = [2, 5, 10, 15];
export const worryOptions = ["לפנות לעסקים שלא מכירים אותי", "לדבר על מחיר", "להופיע מול מצלמה", "הטכנולוגיה והכלים"];

// rough weeks to the goal at this pace (demo math: about 60 hours of work in the path)
export const weeksAt = (hours: number) => Math.max(6, Math.round(60 / hours));

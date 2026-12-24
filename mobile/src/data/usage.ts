// The quota of Si's assistant and agents (Shiriel, 24.12.2026): always in sight, a word at 80%, and a stop at the end.
// Two limits. The monthly one is generous, so one can really ask; the daily one keeps it from being used up in one sitting
// (Shiriel: a student must be able to ask a lot, but not finish the month in a day). A new day opens at midnight, Israel time.
// The numbers are a PROPOSAL until Shiriel sets them. Counted on this device only; the server must do the real counting.
import { createStore } from "./store";
import { isoDay } from "./mine";
import { myPlan, type PlanId } from "./plans";

export const quota: Record<PlanId, number> = { base: 300, advanced: 600, personal: 1200 };
export const daily: Record<PlanId, number> = { base: 15, advanced: 30, personal: 60 };
export const WARN = 0.8;

type Used = { month: string; used: number; day?: string; today?: number };
const store = createStore<Used & { guided: boolean }>("usage", { month: "", used: 0, day: "", today: 0, guided: false });
const month = () => isoDay().slice(0, 7);
const usedNow = (s: Used) => (s.month === month() ? s.used : 0);
const todayNow = (s: Used) => (s.day === isoDay() ? s.today ?? 0 : 0);

export const usage = {
  count() { const s = store.get(); store.set({ month: month(), used: usedNow(s) + 1, day: isoDay(), today: todayNow(s) + 1 }); },
  guided() { store.set({ guided: true }); },
  reset: store.reset,
};

export function useUsage() {
  const s = store.useStore();
  const all = quota[myPlan], perDay = daily[myPlan];
  const used = Math.min(all, usedNow(s)), today = Math.min(perDay, todayNow(s));
  const left = all - used, leftToday = Math.min(left, perDay - today);
  const next = Number(month().slice(5)) % 12 + 1;
  const monthOver = left <= 0;
  return { used, all, left, today, perDay, leftToday, monthOver, over: monthOver || leftToday <= 0, near: used >= all * WARN, nearToday: today >= perDay * WARN, renews: `1.${next}`, guided: s.guided };
}

// how to ask so that one question is enough
export const askWell = [
  { title: "שאלה אחת מדויקת", line: "״איך לענות ללקוח שאמר יקר לי?״ ולא ״תעזור לי במכירות״" },
  { title: "הרקע פעם אחת", line: "מי העסק, מה כבר קרה ומה המטרה. באותה שיחה לא צריך לחזור על זה" },
  { title: "תוצאה אחת בכל פעם", line: "קודם ההודעה, ורק אחר כך התסריט" },
];

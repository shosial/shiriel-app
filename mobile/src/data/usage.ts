// The monthly quota of Si's assistant and agents (Shiriel, 24.12.2026): always in sight, a word at 80%, and a stop at the end.
// The numbers are a PROPOSAL until Shiriel sets them. Counted on this device only; the server must do the real counting.
import { createStore } from "./store";
import { isoDay } from "./mine";
import { myPlan, type PlanId } from "./plans";

export const quota: Record<PlanId, number> = { base: 150, advanced: 300, personal: 600 };
export const WARN = 0.8;

const store = createStore<{ month: string; used: number; guided: boolean }>("usage", { month: "", used: 0, guided: false });
const month = () => isoDay().slice(0, 7);
const usedNow = (s: { month: string; used: number }) => (s.month === month() ? s.used : 0);

export const usage = {
  count() { store.set({ month: month(), used: usedNow(store.get()) + 1 }); },
  guided() { store.set({ guided: true }); },
  reset: store.reset,
};

export function useUsage() {
  const s = store.useStore();
  const all = quota[myPlan];
  const used = Math.min(all, usedNow(s));
  const next = Number(month().slice(5)) % 12 + 1;
  return { used, all, left: all - used, near: used >= all * WARN, over: used >= all, renews: `1.${next}`, guided: s.guided };
}

// how to ask so that one question is enough
export const askWell = [
  { title: "שאלה אחת מדויקת", line: "״איך לענות ללקוח שאמר יקר לי?״ ולא ״תעזור לי במכירות״" },
  { title: "הרקע פעם אחת", line: "מי העסק, מה כבר קרה ומה המטרה. באותה שיחה לא צריך לחזור על זה" },
  { title: "תוצאה אחת בכל פעם", line: "קודם ההודעה, ורק אחר כך התסריט" },
];

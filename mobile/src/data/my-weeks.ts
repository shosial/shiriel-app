// The weekly sheets the student filled in (data/trend-week.ts), newest first, kept on this device like the other stores.
import { createStore } from "./store";
import type { Week } from "./trend-week";

const store = createStore<{ weeks: Week[] }>("weeks", { weeks: [] });
const change = (start: string, edit: (w: Week) => Week) => {
  const { weeks } = store.get();
  const now = weeks.find(w => w.start === start) ?? { start, values: {}, done: [] };
  store.set({ weeks: [edit(now), ...weeks.filter(w => w.start !== start)].sort((a, b) => b.start.localeCompare(a.start)) });
};
export const myWeeks = {
  useStore: store.useStore,
  write: (start: string, key: string, value: string) => change(start, w => ({ ...w, values: { ...w.values, [key]: value } })),
  toggle: (start: string, key: string) => change(start, w => ({ ...w, done: w.done.includes(key) ? w.done.filter(k => k !== key) : [...w.done, key] })),
  reset: store.reset,
};

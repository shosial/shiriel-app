// What the student filled in for the ready bots, and which checks are done (kept on this device, like the other stores).
import { createStore } from "./store";
import type { BotValues } from "./bots";

const store = createStore<{ values: BotValues; done: string[] }>("bots", { values: {}, done: [] });
export const myBots = {
  useStore: store.useStore,
  write: (key: string, value: string) => store.set({ values: { ...store.get().values, [key]: value } }),
  toggle: (key: string) => { const { done } = store.get(); store.set({ done: done.includes(key) ? done.filter(k => k !== key) : [...done, key] }); },
  reset: store.reset,
};

// What a person fills in the financial manager: kept on this device only until the server exists (data/store.ts).
// Income that was paid stays in data/mine.ts, so it is written once and "הכסף שלי" shows the same numbers.
import { createStore } from "./store";
import { id, mine, useMoney } from "./mine";
import { useUser } from "./user";
import { example, noBooks, unnamed, type Books, type Kept, type Settings } from "./finance";

type Lists = Pick<Books, "owed" | "costs" | "home" | "hours" | "packs" | "campaigns">;
const { income: _income, ...empty } = noBooks;
const store = createStore<Omit<Books, "income">>("books", empty);

export const books = {
  settings(patch: Partial<Settings>) { store.set({ settings: { ...store.get().settings, ...patch } }); },
  add<K extends keyof Lists>(list: K, entry: Omit<Lists[K][number], "id">) { store.set({ [list]: [...store.get()[list], { ...entry, id: id() }] } as unknown as Partial<Lists>); },
  update<K extends keyof Lists>(list: K, entryId: string, patch: Partial<Lists[K][number]>) {
    store.set({ [list]: store.get()[list].map(x => (x.id === entryId ? { ...x, ...patch } : x)) } as unknown as Partial<Lists>);
  },
  remove(list: keyof Lists, entryId: string) { store.set({ [list]: store.get()[list].filter(x => x.id !== entryId) } as unknown as Partial<Lists>); },
  // a payment that was waiting has arrived: from here on it is income
  arrived(entryId: string, date: string) {
    const o = store.get().owed.find(x => x.id === entryId);
    if (!o) return;
    books.remove("owed", entryId);
    mine.addIncome(o.what || unnamed, o.sum, date);
  },
  kept(year: string, patch: Kept) { store.set({ kept: { ...store.get().kept, [year]: { ...store.get().kept[year], ...patch } } }); },
  reset: store.reset,
};

// the person's own books, or the example (with "sample data" on in Settings, or when asked for here)
export function useBooks(showExample: boolean): Books {
  const own = store.useStore();
  const { entries } = useMoney();
  const { sample } = useUser();
  return sample || showExample ? example : { ...own, income: entries };
}

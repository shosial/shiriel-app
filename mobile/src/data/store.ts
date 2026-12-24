// A small store shared by the screens. On the web it is also kept in the browser (localStorage), on this device only,
// so a refresh keeps what the user filled in. On iPhone/Android it lives in memory until the server exists.
import { useSyncExternalStore } from "react";

const PREFIX = "si:";
const disk = () => {
  try { return typeof window !== "undefined" && window.localStorage ? window.localStorage : null; } catch { return null; }
};

export function createStore<T extends object>(key: string, initial: T) {
  const read = (): T => {
    try { const raw = disk()?.getItem(PREFIX + key); return raw ? { ...initial, ...JSON.parse(raw) } : initial; } catch { return initial; }
  };
  let state = read();
  const subs = new Set<() => void>();
  const get = () => state;
  const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
  return {
    get,
    set(patch: Partial<T>) {
      state = { ...state, ...patch };
      try { disk()?.setItem(PREFIX + key, JSON.stringify(state)); } catch { /* storage is full or blocked: memory only */ }
      subs.forEach(f => f());
    },
    reset() {
      state = initial;
      try { disk()?.removeItem(PREFIX + key); } catch { /* nothing kept */ }
      subs.forEach(f => f());
    },
    // named like a hook (not "use"): otherwise the React compiler remembers the first value and the screen never updates
    useStore: () => useSyncExternalStore(subscribe, get, get),
  };
}

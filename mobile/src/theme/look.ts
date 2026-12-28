// Two small app-wide choices, kept in memory and shared by every screen:
// - the look: "ink" (black and cream with soft shadows and a dark hero card, 17-18.12.2026) or "warm" (the 14.12
//   style 2, warm paper and terracotta). Settings > המראה switches between them, so the two can be compared on the phone.
// - who is looking: a team member can see the app as a student ("student") or open the team dashboard ("team").
// 28.12.2026: "night", a trial look from a reel Shiriel sent: black, white and ONE bright color that is kept for the button and for
// progress. The color is a choice (lime, a bright gold, or the same gold on the whole next-step card) so they can be compared on the phone. The look is kept on the device.
import { useSyncExternalStore } from "react";
import { createStore } from "@/data/store";

export type Look = "ink" | "warm" | "night";
export type Accent = "lime" | "gold" | "goldCard";
export type ViewAs = "student" | "team";

type State = { viewAs: ViewAs | null };
// everyone starts as a regular student; only opening the team dashboard (/admin) turns the team switch on
let state: State = { viewAs: null };
const subs = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  subs.forEach(f => f());
}
function subscribe(f: () => void) {
  subs.add(f);
  return () => { subs.delete(f); };
}

// a trial build can open in another look (EXPO_PUBLIC_LOOK=night); the app itself opens in ink
const first: Look = process.env.EXPO_PUBLIC_LOOK === "night" ? "night" : "ink";
const kept = createStore<{ look: Look; accent: Accent }>("look", { look: first, accent: "lime" });
export function useLook(): Look { return kept.useStore().look; }
export function useAccent(): Accent {
  const { accent } = kept.useStore();
  // a color that was on trial and dropped (orange) may still be kept on a device
  return accent === "gold" || accent === "goldCard" ? accent : "lime";
}
export function setLook(look: Look) { kept.set({ look }); }
export function setAccent(accent: Accent) { kept.set({ look: "night", accent }); }

// only in a trial build: the page around the demo has buttons that switch the look, to compare
if (process.env.EXPO_PUBLIC_LOOK && typeof window !== "undefined") (window as any).siLook = { setLook, setAccent };

// null: a regular student (no team switch). The real app will ask the server who is on the team.
export function useViewAs(): ViewAs | null {
  return useSyncExternalStore(subscribe, () => state.viewAs, () => state.viewAs);
}
export function setViewAs(viewAs: ViewAs | null) { set({ viewAs }); }

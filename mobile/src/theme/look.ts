// Two small app-wide choices, kept in memory and shared by every screen:
// - the look: "ink" (black and cream with soft shadows and a dark hero card, 17-18.12.2026) or "warm" (the 14.12
//   style 2, warm paper and terracotta). Settings > המראה switches between them, so the two can be compared on the phone.
// - who is looking: a team member can see the app as a student ("student") or open the team dashboard ("team").
// 28.12.2026: "night", from a reel Shiriel sent: black, white and one bright gold, with today's card itself in gold.
// Shiriel chose it (over lime, orange and gold on the button only), so it is the default. The look is kept on the device.
import { useSyncExternalStore } from "react";
import { createStore } from "@/data/store";

export type Look = "ink" | "warm" | "night";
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

const kept = createStore<{ look: Look }>("look", { look: "night" });
export function useLook(): Look { return kept.useStore().look; }
export function setLook(look: Look) { kept.set({ look }); }

// null: a regular student (no team switch). The real app will ask the server who is on the team.
export function useViewAs(): ViewAs | null {
  return useSyncExternalStore(subscribe, () => state.viewAs, () => state.viewAs);
}
export function setViewAs(viewAs: ViewAs | null) { set({ viewAs }); }

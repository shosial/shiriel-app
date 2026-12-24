// Two small app-wide choices, kept in memory and shared by every screen:
// - the look: "ink" (black and cream with soft shadows and a dark hero card, 17-18.12.2026) or "warm" (the 14.12
//   style 2, warm paper and terracotta). Settings > המראה switches between them, so the two can be compared on the phone.
// - who is looking: a team member can see the app as a student ("student") or open the team dashboard ("team").
import { useSyncExternalStore } from "react";

export type Look = "ink" | "warm";
export type ViewAs = "student" | "team";

type State = { look: Look; viewAs: ViewAs | null };
// everyone starts as a regular student; only opening the team dashboard (/admin) turns the team switch on
let state: State = { look: "ink", viewAs: null };
const subs = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  subs.forEach(f => f());
}
function subscribe(f: () => void) {
  subs.add(f);
  return () => { subs.delete(f); };
}

export function useLook(): Look {
  return useSyncExternalStore(subscribe, () => state.look, () => state.look);
}
export function setLook(look: Look) { set({ look }); }

// null: a regular student (no team switch). The real app will ask the server who is on the team.
export function useViewAs(): ViewAs | null {
  return useSyncExternalStore(subscribe, () => state.viewAs, () => state.viewAs);
}
export function setViewAs(viewAs: ViewAs | null) { set({ viewAs }); }

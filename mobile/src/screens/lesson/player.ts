// One shared player for the lesson screens and drive mode. The place is kept as (chapter, part of the chapter),
// so switching between video and audio continues at the same point even though their lengths differ.
// In the demo there are no media files: a timer moves the place forward while "playing".
// It keeps running when leaving the screen, like a podcast app.
import { useSyncExternalStore } from "react";
import { findLesson, lessons, type Lesson } from "@/data/lessons";

export type Form = "video" | "audio" | "quiz";
type State = { lessonId: string; chapter: number; part: number; playing: boolean; speed: number; form: Form; drive: boolean; touched: boolean };

let state: State = { lessonId: "l8", chapter: 2, part: 0.4, playing: false, speed: 1, form: "video", drive: false, touched: false };
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

const set = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach(l => l()); };
const len = (l: Lesson, ch: number, form: Form) => (form === "video" ? l.chapters[ch].video : l.chapters[ch].audio);
const playForm = (): Form => (state.form === "video" ? "video" : "audio");

function tick() {
  const l = findLesson(state.lessonId);
  let { chapter, part } = state;
  part += state.speed / len(l, chapter, playForm());
  if (part >= 1) {
    if (chapter < l.chapters.length - 1) { chapter += 1; part = 0; }
    else {
      // end of the lesson: drive mode goes on to the next lesson of the course, otherwise stop
      const next = lessons[lessons.indexOf(l) + 1];
      if (state.drive && next) { set({ lessonId: next.id, chapter: 0, part: 0 }); return; }
      stop(); set({ part: 1 }); return;
    }
  }
  set({ chapter, part });
}

function stop() { if (timer) clearInterval(timer); timer = undefined; set({ playing: false }); }

export const player = {
  get: () => state,
  play() { if (timer) return; timer = setInterval(tick, 1000); set({ playing: true, touched: true }); },
  pause: stop,
  toggle() { state.playing ? stop() : player.play(); },
  setForm(form: Form) { set({ form }); if (form === "quiz") stop(); },
  setDrive(drive: boolean) { set({ drive, form: drive ? "audio" : state.form }); },
  setSpeed(speed: number) { set({ speed }); },
  open(lessonId: string) { if (lessonId !== state.lessonId) { stop(); set({ lessonId, chapter: 0, part: 0 }); } },
  jump(chapter: number) { set({ chapter, part: 0, touched: true }); },
  // seconds forward or back, inside the lesson
  skip(sec: number) {
    const l = findLesson(state.lessonId);
    const f = playForm();
    let t = position(l, f) + sec;
    t = Math.max(0, Math.min(t, total(l, f) - 1));
    let ch = 0;
    while (ch < l.chapters.length - 1 && t >= len(l, ch, f)) { t -= len(l, ch, f); ch += 1; }
    set({ chapter: ch, part: t / len(l, ch, f), touched: true });
  },
  next() {
    const l = findLesson(state.lessonId);
    const n = lessons[lessons.indexOf(l) + 1];
    if (n) set({ lessonId: n.id, chapter: 0, part: 0 });
  },
};

export const total = (l: Lesson, form: Form) => l.chapters.reduce((s, c) => s + (form === "video" ? c.video : c.audio), 0);
export const chapterStart = (l: Lesson, ch: number, form: Form) => l.chapters.slice(0, ch).reduce((s, c) => s + (form === "video" ? c.video : c.audio), 0);
export function position(l: Lesson, form: Form, s: State = state) {
  return chapterStart(l, s.chapter, form) + s.part * len(l, s.chapter, form);
}

export function usePlayer() {
  return useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, player.get, player.get);
}

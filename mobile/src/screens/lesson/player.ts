// One shared player for the lesson screens and drive mode. The place is kept as (chapter, part of the chapter),
// so switching between video and audio continues at the same point even though their lengths differ.
// A lesson with real media (src/content/media) is played by the media host (media.tsx), which drives the place
// from the file's time; the others have no files yet, so a timer moves the place forward while "playing".
// It keeps running when leaving the screen, like a podcast app.
import { useSyncExternalStore } from "react";
import { audioLessons, findLesson, lessons, nextAudioLesson, isRead, type Lesson } from "@/data/lessons";
import { mine } from "@/data/mine";

export type Form = "video" | "audio" | "quiz";
// heard: lessons played to the end (video or audio). quizzed: lessons whose quiz was finished.
// A lesson is complete with both, or when a user who already knows it passes the quiz first (`passed`).
type State = { lessonId: string; chapter: number; part: number; playing: boolean; speed: number; form: Form; drive: boolean; touched: boolean; heard: string[]; quizzed: string[] };

let state: State = { lessonId: "sales-1", chapter: 0, part: 0, playing: false, speed: 1, form: "video", drive: false, touched: false, heard: [], quizzed: [] };
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

const set = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach(l => l()); };
const len = (l: Lesson, ch: number, form: Form) => (form === "video" ? l.chapters[ch].video : l.chapters[ch].audio);
const playForm = (): Form => (state.form === "video" ? "video" : "audio");

// the media host, when the current lesson and form have a real file
type Media = { play(): void; pause(): void };
let media: Media | null = null;

// end of the lesson: it counts as heard; drive mode goes on to the next lesson that can be heard, otherwise stop
function finish() {
  const l = findLesson(state.lessonId);
  const heard = state.heard.includes(l.id) ? state.heard : [...state.heard, l.id];
  const next = nextAudioLesson(l);
  if (state.drive && next) { set({ lessonId: next.id, chapter: 0, part: 0, heard }); return; }
  stop(); set({ part: 1, heard });
}

function tick() {
  const l = findLesson(state.lessonId);
  let { chapter, part } = state;
  part += state.speed / len(l, chapter, playForm());
  if (part >= 1) {
    if (chapter < l.chapters.length - 1) { chapter += 1; part = 0; }
    else { finish(); return; }
  }
  set({ chapter, part });
}

function stop() { if (timer) clearInterval(timer); timer = undefined; media?.pause(); set({ playing: false }); }

export const player = {
  get: () => state,
  play() {
    if (media) { media.play(); set({ playing: true, touched: true }); return; }
    if (timer) return; timer = setInterval(tick, 1000); set({ playing: true, touched: true });
  },
  // the media host takes over (or gives back) the clock
  attach(m: Media | null) {
    const was = state.playing;
    if (timer) { clearInterval(timer); timer = undefined; }
    media?.pause();
    media = m;
    if (was) { set({ playing: false }); player.play(); }
  },
  // the file's time, in seconds from the start of the lesson, becomes (chapter, part)
  sync(sec: number) {
    const l = findLesson(state.lessonId);
    const f = playForm();
    let t = Math.max(0, sec), ch = 0;
    while (ch < l.chapters.length - 1 && t >= len(l, ch, f)) { t -= len(l, ch, f); ch += 1; }
    set({ chapter: ch, part: Math.min(1, t / len(l, ch, f)) });
  },
  ended: () => finish(),
  pause: stop,
  toggle() { state.playing ? stop() : player.play(); },
  setForm(form: Form) {
    if (form === "audio" && (findLesson(state.lessonId).visualOnly || isRead(findLesson(state.lessonId)))) return; // no audio form
    set({ form }); if (form === "quiz") stop();
  },
  setDrive(drive: boolean) {
    if (!drive) { set({ drive, form: findLesson(state.lessonId).visualOnly ? "video" : state.form }); return; }
    // drive mode plays only lessons that can be heard: a visual lesson is skipped to the next one
    const l = findLesson(state.lessonId);
    const to = audioLessons.includes(l) ? l : nextAudioLesson(l) ?? audioLessons[0];
    set({ drive, form: "audio", ...(to && to.id !== l.id ? { lessonId: to.id, chapter: 0, part: 0 } : {}) });
  },
  // a lesson without a recording is read to the end
  read() { finish(); set({ touched: true }); },
  // knew it already: a good result in the quiz completes the lesson without playing it (Shiriel, 24.12.2026)
  passed(lessonId: string) { if (!state.heard.includes(lessonId)) set({ heard: [...state.heard, lessonId] }); player.quizDone(lessonId); },
  quizDone(lessonId: string) {
    mine.lessonDone(lessonId);
    if (!state.quizzed.includes(lessonId)) set({ quizzed: [...state.quizzed, lessonId] });
  },
  setSpeed(speed: number) { set({ speed }); },
  open(lessonId: string) {
    if (lessonId !== state.lessonId) { stop(); set({ lessonId, chapter: 0, part: 0 }); }
    if ((findLesson(lessonId).visualOnly || isRead(findLesson(lessonId))) && state.form === "audio") set({ form: "video" });
  },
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
    const n = state.drive ? nextAudioLesson(l) : lessons[lessons.indexOf(l) + 1];
    if (n) set({ lessonId: n.id, chapter: 0, part: 0 });
  },
};

export const total = (l: Lesson, form: Form) => l.chapters.reduce((s, c) => s + (form === "video" ? c.video : c.audio), 0);
export const chapterStart = (l: Lesson, ch: number, form: Form) => l.chapters.slice(0, ch).reduce((s, c) => s + (form === "video" ? c.video : c.audio), 0);
export function position(l: Lesson, form: Form, s: State = state) {
  return chapterStart(l, s.chapter, form) + s.part * len(l, s.chapter, form);
}

export const isHeard = (s: State, id: string) => s.heard.includes(id);
export const isQuizzed = (s: State, id: string) => s.quizzed.includes(id);

export function usePlayer() {
  return useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, player.get, player.get);
}

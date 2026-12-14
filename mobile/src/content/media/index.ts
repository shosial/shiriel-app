// The real lesson media (docs/lesson-videos.md): for each lesson that has been produced, the video (slides +
// Hebrew voiceover), the audio form for talk lessons, the chapter start times and the Hebrew captions.
// scripts/lesson-video.mjs writes the JSON next to this file and the files to assets/lessons/<id>/.
// For now the files ship inside the app (one pilot lesson); the full course will stream from storage (see the doc).
import sales1 from "./sales-1.json";

export type Cue = { start: number; end: number; text: string };
export type MediaTrack = { src: number | string; duration: number; chapters: number[]; cues: Cue[] };
export type LessonMedia = { video: MediaTrack; audio?: MediaTrack };

type Manifest = { lessonId: string; video: Omit<MediaTrack, "src">; audio?: Omit<MediaTrack, "src"> };
const make = (m: Manifest, video: number, audio?: number): LessonMedia => ({
  video: { ...m.video, src: video },
  ...(m.audio && audio ? { audio: { ...m.audio, src: audio } } : {}),
});

export const lessonMedia: Record<string, LessonMedia> = {
  "sales-1": make(sales1 as Manifest, require("../../../assets/lessons/sales-1/video.mp4"), require("../../../assets/lessons/sales-1/audio.m4a")),
};

// the length of each chapter in a track, from its start times
export const chapterLengths = (t: Omit<MediaTrack, "src">) =>
  t.chapters.map((s, i) => (i + 1 < t.chapters.length ? t.chapters[i + 1] : t.duration) - s);

export const cueAt = (t: MediaTrack | undefined, sec: number) => t?.cues.find(c => sec >= c.start && sec < c.end);

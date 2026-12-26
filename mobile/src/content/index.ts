// The course content, one JSON file per area (docs/lessons-and-agents.md). Each area has a short summary and
// lessons in the three forms: the video script ("show" + "say"), the audio script ("say" + "audioOnly", which
// tells in words what the video shows), a short quiz and one task for the day.
// "say" and "audioOnly" are the words of the recording, in the plural, and stay as recorded. "read" and "audioRead" are the same
// words for reading, with the forms of address inside (data/address.ts).
// The server's AI agents read the same files (src/agents), so they answer only from what is written here.
import type { Chapter, Lesson, LessonFacts, OpenTool, Question } from "@/data/lessons";
import businessSetup from "./business-setup.json";
import sales from "./sales.json";
import strategy from "./strategy.json";
import organic from "./organic.json";
import paid from "./paid.json";
import management from "./management.json";
import finance from "./finance.json";
import salesPsychology from "./sales-psychology.json";
import clientPsychology from "./client-psychology.json";
import packages from "./packages.json";
import aiMarketing from "./ai-marketing.json";
import ugc from "./ugc.json";
import editing from "./editing.json";
import acquisition from "./acquisition.json";
import copywriting from "./copywriting.json";
import basics from "./basics.json";
import contentWriting from "./content-writing.json";
import clientWork from "./client-work.json";
import mindset from "./mindset.json";
import filming from "./filming.json";
import claudeTools from "./claude-tools.json";
import aiTalk from "./ai-talk.json";
import aiLife from "./ai-life.json";
import systems from "./systems.json";
import { isOpen } from "@/data/held";
import { chapterLengths, lessonMedia } from "./media";

export type ContentChapter = { title: string; slide: string[]; show: string; say: string; audioOnly?: string; read?: string; audioRead?: string };
export type ContentLesson = {
  id: string; number: number; title: string; teaser: string; visualOnly?: boolean;
  chapters: ContentChapter[]; quiz: Question[]; task: { text: string; why: string }; facts?: LessonFacts; open?: OpenTool;
};
export type Domain = {
  id: string; title: string; course: string; updated: string;
  summary: { line: string; points: string[] };
  lessons: ContentLesson[];
  sources: { title: string; url: string }[];
};

// the order the areas are learned in: mindset first, set up the business, know who to talk to, find and bring people,
// sell, then run the work and the money
// a lesson that waits for its screenshots (data/held.ts) is left out, and the rest are counted without it
export const domains = ([
  mindset, basics, businessSetup, strategy, acquisition, organic, contentWriting, copywriting, filming, editing, aiMarketing, claudeTools, aiTalk, aiLife, systems, ugc,
  sales, salesPsychology, clientPsychology, packages, paid, clientWork, management, finance,
] as unknown as Domain[]).map(d => ({ ...d, lessons: d.lessons.filter(l => isOpen(l.id)).map((l, i) => ({ ...l, number: i + 1 })) }));

// Hebrew speech runs at about 2.2 words a second; the lengths are estimates until real recordings exist
const seconds = (text: string) => Math.max(20, Math.round(text.split(/\s+/).filter(Boolean).length / 2.2));

export const videoScript = (ch: ContentChapter) => `על המסך: ${ch.show}\n\n${ch.read ?? ch.say}`;
export const audioScript = (ch: ContentChapter) => [ch.read ?? ch.say, ch.audioRead ?? ch.audioOnly].filter(Boolean).join("\n\n");
const spoken = (ch: ContentChapter) => [ch.say, ch.audioOnly].filter(Boolean).join(" ");

// a lesson that was produced (src/content/media) takes its chapter lengths from the real files
const toChapter = (ch: ContentChapter, i: number, id: string): Chapter => ({
  title: ch.title,
  slide: ch.slide,
  video: lessonMedia[id] ? chapterLengths(lessonMedia[id].video)[i] : seconds(ch.say) + 5,
  audio: lessonMedia[id]?.audio ? chapterLengths(lessonMedia[id].audio!)[i] : seconds(spoken(ch)),
  visual: ch.audioOnly ? "כאן כדאי להציץ בסרטון" : undefined,
  script: { video: videoScript(ch), audio: audioScript(ch) },
});

// every lesson in the player's shape, so it opens at /lesson/<id> in the three forms
export const courseLessons: Lesson[] = domains.flatMap(d => d.lessons.map(l => ({
  id: l.id, course: d.course, courseId: d.id, number: l.number, title: l.title, teaser: l.teaser, visualOnly: l.visualOnly,
  chapters: l.chapters.map((ch, i) => toChapter(ch, i, l.id)), quiz: l.quiz, task: l.task, facts: l.facts, open: l.open,
})));

export const findDomain = (id?: string) => domains.find(d => d.id === id);

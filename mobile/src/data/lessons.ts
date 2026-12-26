// One lesson in three forms (video, audio, quiz), sample data for the demo (docs/learning-formats.md).
// The chapters are the same in every form, so the place is kept by chapter when switching forms.
// Lengths are in seconds. "visual" marks a chapter that is easier to follow by watching.

// "script" holds the full words of the video and the audio (src/content); the sample lesson below has none
export type Chapter = { title: string; video: number; audio: number; visual?: string; slide: string[]; script?: { video: string; audio: string } };

export type Question =
  | { kind: "choice"; q: string; options: string[]; answer: number; why: string }
  | { kind: "truefalse"; q: string; answer: boolean; why: string }
  | { kind: "fill"; q: string; options: string[]; answer: number; why: string }
  | { kind: "order"; q: string; parts: string[]; why: string };

// visualOnly: a lesson that shows actions on the screen (a tool, a site, an editor). It has no audio form and is not
// part of drive mode, because it cannot be followed by ear (Shiriel, 14.12.2026). Audio is only for talk-style lessons.
// The quiz comes after watching or listening; whoever knows the material already may take it first and skip (24.12.2026).
// tools: prices and limits of tools, not taxes (other words around them)
// numbers that change every year, with the date they were checked and the official pages (shown under the lesson)
export type LessonFacts = { checked: string; rows: { label: string; value: string }[]; sources: { title: string; url: string }[]; tools?: boolean };

// open: the tool in the app that goes with the lesson
export type OpenTool = { title: string; line: string; href: string };

export type Lesson = {
  id: string; course: string; courseId: string; number: number; title: string; teaser: string; visualOnly?: boolean;
  chapters: Chapter[]; quiz: Question[]; task: { text: string; why: string }; facts?: LessonFacts; open?: OpenTool;
};

import { courseLessons } from "@/content";
import { lessonMedia } from "@/content/media";

const short = (title: string, audio: number): Chapter[] => [{ title, video: audio, audio, slide: [] }];

export const lessons: Lesson[] = [
  {
    id: "l8", course: "גיוס לקוחות מאפס", courseId: "k1", number: 8,
    title: "ההודעה הראשונה שפותחת שיחה",
    teaser: "איך כותבים לעסק שלא מכיר אותך, בלי להישמע כמו ספאם",
    chapters: [
      { title: "למה ההודעה הראשונה קובעת", video: 100, audio: 95, slide: ["רוב העסקים מחליטים בשנייה אם לענות", "המטרה: שיחה, לא מכירה"] },
      { title: "שלושה חלקים: שם, משהו שראיתי, שאלה קלה", video: 130, audio: 120, slide: ["1. השם של העסק או של הבעלים", "2. משהו אמיתי שראיתי אצלם", "3. שאלה שעונים עליה במילה אחת"] },
      { title: "3 טעויות שמרחיקות", video: 100, audio: 90, slide: ["מחירון בהודעה הראשונה", "\"היי, אני מנהלת סושיאל\"", "הודעה ארוכה מדי"] },
      { title: "לפני ואחרי: הודעה אמיתית", video: 100, audio: 85, visual: "כאן מראים את ההודעה על המסך", slide: ["לפני: \"היי! אני מנהלת סושיאל, רוצים הצעת מחיר?\"", "אחרי: \"היי נועה, ראיתי את הסטורי על המאפה החדש. מי מצלם אצלכם?\""] },
      { title: "המשימה שלך להיום", video: 70, audio: 60, slide: ["עסק אחד", "שלושה חלקים", "לשלוח היום"] },
    ],
    quiz: [
      { kind: "choice", q: "איזו הודעה הכי פותחת שיחה?", options: [
        "היי! אני מנהלת סושיאל, מצרפת מחירון",
        "היי נועה, ראיתי את הסטורי על המאפה החדש. מי מצלם אצלכם?",
        "שלום, אשמח לקבוע פגישת היכרות של שעה",
      ], answer: 1, why: "יש בה שם, משהו אמיתי שראית, ושאלה קלה. אין בה מכירה." },
      { kind: "truefalse", q: "כדאי לשלוח את המחירון כבר בהודעה הראשונה.", answer: false, why: "מחיר לפני שיחה מרגיש כמו פרסומת. קודם שיחה, אחר כך מחיר." },
      { kind: "order", q: "סדרו את שלושת החלקים של ההודעה", parts: ["השם שלהם", "משהו שראיתי אצלם", "שאלה קלה"], why: "שם פותח, מה שראית מוכיח שזה לא העתק-הדבק, והשאלה מזמינה תשובה." },
      { kind: "fill", q: "שאלה קלה היא שאלה שאפשר לענות עליה ב____", options: ["מילה אחת", "פגישה", "מייל ארוך"], answer: 0, why: "ככל שקל יותר לענות, יותר אנשים עונים." },
      { kind: "choice", q: "העסק לא ענה יומיים. מה עושים?", options: [
        "[תוותרי|תוותר|מוותרים], הם לא מעוניינים",
        "[שלחי|שלח|שולחים] שוב את אותה הודעה",
        "[שלחי|שלח|שולחים] הודעה קצרה אחת עם משהו חדש [שראית|שראיתם]",
      ], answer: 2, why: "תזכורת אחת, עדינה וחדשה, מחזירה הרבה שיחות. יותר מזה כבר מציק." },
    ],
    task: { text: "[שלחי|שלח|לשלוח] הודעה ראשונה לעסק אחד, לפי שלושת החלקים", why: "עסק אחד מספיק. העיקר לשלוח היום." },
  },
  { id: "l9", course: "גיוס לקוחות מאפס", courseId: "k1", number: 9, title: "מה עונים כשמבקשים מחיר", teaser: "", chapters: short("מה עונים כשמבקשים מחיר", 410), quiz: [], task: { text: "", why: "" } },
  { id: "l10", course: "גיוס לקוחות מאפס", courseId: "k1", number: 10, title: "מעקב בלי להציק", teaser: "", chapters: short("מעקב בלי להציק", 380), quiz: [], task: { text: "", why: "" } },
  // the course content by area (src/content): summaries, lessons in three forms, quizzes and daily tasks
  ...courseLessons,
];

export const findLesson = (id?: string) => lessons.find(l => l.id === id) ?? lessons[0];

// a lesson whose video and voiceover are not made yet is read, chapter by chapter
export const isRead = (l: Lesson) => !lessonMedia[l.id]?.video;
// the lessons that can be heard: the ones with a real voiceover, and not the visual ones (drive mode plays only these)
export const audioLessons = lessons.filter(l => !l.visualOnly && !!lessonMedia[l.id]?.audio);
export const nextAudioLesson = (l: Lesson) => audioLessons.find(x => lessons.indexOf(x) > lessons.indexOf(l));

// the streak: days in a row with at least one finished step, lesson or quiz; the week runs Sunday to Saturday.
// In the demo a step is already done today, so today is counted.
export const streak = { days: 9, week: [true, true, false, false, false, false, false], todayIndex: 1, freezes: 1 };

export const fmt = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// "אתגר סטורי של שבוע": seven days, one small story task a day, practised right after the story lessons
// (meeting 7 of the program, lessons organic-4 and organic-5). Each day says what to film, gives a sample of what to
// say (the student fills in their own details), the sticker to add, and the lesson it practises. The week ends with
// a short review that picks the story to keep in highlights and the one to try as a paid story (paid-6).
// Demo: progress is kept in memory, like the path answers (data/path.ts).
import { useSyncExternalStore } from "react";

export type ChallengeDay = {
  day: number; title: string; task: string; steps: string[]; sample: string; sticker?: string; minutes: number; lessonId: string;
};

export const challengeDays: ChallengeDay[] = [
  { day: 1, title: "מי אני ומה אני עושה", minutes: 5, lessonId: "organic-3",
    task: "סטורי אחד, [תדברי|תדבר|מדברים] לטלפון, שלושה משפטים.",
    steps: ["אור מהחלון מול הפנים", "משפט אחד: השם שלך ומה התחום", "משפט שני: למי העזרה שלך מתאימה ובמה", "משפט שלישי: מה יהיה כאן השבוע"],
    sample: "היי, כאן [השם]. העבודה שלי היא לעזור ל[למי] עם [הבעיה]. השבוע אראה לכם איך זה נראה מבפנים.",
    sticker: "שאלה: מה הייתם רוצים לראות השבוע?" },
  { day: 2, title: "מאחורי הקלעים", minutes: 10, lessonId: "organic-1",
    task: "שלושה סטוריז מיום עבודה אמיתי: איפה עובדים, על מה עובדים עכשיו, ומה הדבר הבא.",
    steps: ["[אל תסדרי ואל תלטשי|אל תסדר ואל תלטש|לא מסדרים ולא מלטשים]", "טקסט קצר על כל סטורי", "לפחות אחד מהשלושה עם הפנים. השאר: ידיים, מסך או שולחן"],
    sample: "ככה נראה הבוקר שלי היום: [מה עושים]. עוד שעה [הדבר הבא].",
    sticker: "סקר: קפה או תה לפני שמתחילים?" },
  { day: 3, title: "טיפ אחד", minutes: 10, lessonId: "organic-5",
    task: "רצף של שלושה: הבעיה, הטיפ, ואיך זה נראה בפועל.",
    steps: ["סטורי 1: הבעיה במשפט אחד", "סטורי 2: הטיפ, צעד אחד", "סטורי 3: [הראי|הראה|מראים] דוגמה"],
    sample: "רוב [הקהל] עושים [טעות]. טיפ אחד שמשנה את זה: [הטיפ]. הנה איך זה נראה אצלי.",
    sticker: "חידון: מה לדעתכם הטעות הכי נפוצה?" },
  { day: 4, title: "שומעים את הקהל", minutes: 10, lessonId: "organic-5",
    task: "סטורי עם שאלה פתוחה, ואחר כך הודעה אישית לכל מי שענה.",
    steps: ["שאלה אחת שקשורה לשירות שלך", "[תעני|תענה|עונים] בהודעה לכל תשובה", "[תשמרי|תשמור|שומרים] את המילים של הקהל בצד: הן הפתיחים של הקמפיין"],
    sample: "שאלה אמיתית: מה הכי מסתבך לכם עם [התחום]? אני עונה לכל תשובה.",
    sticker: "שאלה פתוחה" },
  { day: 5, title: "טעות שעשיתי", minutes: 5, lessonId: "filming-1",
    task: "סטורי אחד מול המצלמה: טעות שעשית בעבודה, ומה למדת ממנה.",
    steps: ["פנים לטלפון, בגובה העיניים", "סיפור קצר, לא נאום", "[תסיימי|תסיים|מסיימים] במה שעושים אחרת היום"],
    sample: "פעם [הטעות]. מה שלמדתי מזה: [הלקח]. מאז אני תמיד [מה עושים היום].",
    sticker: "סליידר: כמה זה מוכר לכם?" },
  { day: 6, title: "לקוח או תוצאה", minutes: 10, lessonId: "paid-7",
    task: "סטורי של הוכחה: לפני ואחרי, תוצאה מהעבודה, או הודעה של לקוח.",
    steps: ["[תבקשי|תבקש|מבקשים] מהלקוח רשות לפני שמעלים", "[תסתירי|תסתיר|מסתירים] שם ומספר טלפון", "אין עוד לקוחות? [הראי|הראה|מראים] עבודה מתרגול או לפני ואחרי של העמוד שלך"],
    sample: "ככה זה נראה לפני, וככה אחרי. מה השתנה: [השינוי].",
    sticker: undefined },
  { day: 7, title: "הזמנה לפעולה", minutes: 15, lessonId: "organic-5",
    task: "רצף מלא של חמישה: פתיח, סיפור, שאלה, הוכחה והזמנה.",
    steps: ["[השתמשי|השתמש|משתמשים] במה שעבד השבוע", "הזמנה אחת בלבד", "[תעני|תענה|עונים] לכל הודעה באותו יום"],
    sample: "השבוע הראיתי לכם [מה הראיתם]. רוצים שאעזור גם לכם? שלחו לי את המילה [מילה] בהודעה.",
    sticker: "קישור לוואטסאפ, או מילה לשלוח בהודעה" },
];

export const weekReview = [
  "איזה סטורי קיבל הכי הרבה תשובות והודעות?",
  "באיזה סטורי הכי הרבה אנשים יצאו?",
  "מה הקהל כתב בשאלה הפתוחה, במילים שלו?",
  "איזה סטורי שומרים בהדגשות, ובאיזו הדגשה?",
  "איזה סטורי הכי מתאים לנסות כסטורי ממומן?",
];

let done = new Set<number>();
let snapshot = { done };
const listeners = new Set<() => void>();

export const challenge = {
  get: () => snapshot,
  toggle(day: number) {
    done = new Set(done);
    if (done.has(day)) done.delete(day); else done.add(day);
    snapshot = { done };
    listeners.forEach(l => l());
  },
};

export const useChallenge = () => useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, challenge.get, challenge.get).done;

// today = the first day not done yet
export const todayIndex = (d: Set<number>) => challengeDays.findIndex(x => !d.has(x.day));

// "תכנית הליווי": the 8 meetings of the mentoring program, as Shiriel set them (16.12.2026). Every meeting has the
// app lessons that go with it (src/content), so a student can learn before or after the meeting. The lessons are
// open in every package; the live meetings themselves are part of personal mentoring (data/plans.ts).
// The guest coach (meeting 3) and the monthly marketing coach will be named later.
import { courseLessons } from "@/content";

// extra: a hands-on part of the meeting that is not a lesson (e.g. the 7-day story challenge screen)
export type Meeting = { number: number; title: string; goal: string; format: string; note?: string; lessonIds: string[]; extra?: { title: string; subtitle: string; href: "/story-challenge" } };

export const meetings: Meeting[] = [
  { number: 1, title: "אפיון העסק שלך", format: "מפגש",
    goal: "להבין את החוזקות והחולשות שלך, להתאים את העסק אליך, ולבנות מפת דרך ראשונה של צעדים.",
    lessonIds: ["strategy-6", "claude-tools-1", "strategy-1", "strategy-3"] },
  { number: 2, title: "אפיון עסק ומחקר מתחרים עם AI", format: "מפגש",
    goal: "לדעת איך עושים אפיון לעסק של לקוח, ואיך עושים מחקר מתחרים בעזרת AI.",
    lessonIds: ["strategy-7", "strategy-5", "claude-tools-2", "strategy-2", "ai-marketing-4"] },
  { number: 3, title: "כתיבת תוכן", format: "מפגש עם מאמן אורח",
    goal: "לכתוב תוכן שעוצר את הגלילה ומביא פניות, מרעיון ועד הנעה לפעולה.",
    note: "מאמן אורח שמלמד יצירת תוכן. בנוסף, פעם בחודש מפגש עם מאמן או מאמנת שיווק.",
    lessonIds: ["content-writing-4", "content-writing-1", "content-writing-2", "claude-tools-4", "content-writing-3", "claude-tools-3", "organic-6", "ai-marketing-1"] },
  { number: 4, title: "צילום התוכן", format: "שיעור מצולם",
    goal: "לצלם בטלפון ולהיראות מקצועיים: אור, סאונד, מסגרת, ויום צילום אחד לשבוע של תוכן.",
    lessonIds: ["filming-1", "filming-2", "mindset-1"] },
  { number: 5, title: "עריכת התוכן", format: "מפגש",
    goal: "ללמוד מה חשוב בעריכה, לנתח סגנונות, לא להיתקע בסגנון אחד, ולהשתמש ב-AI.",
    lessonIds: ["editing-3", "editing-1", "editing-2"] },
  { number: 6, title: "קמפיין ממומן", format: "שיעור מצולם, ובניית קמפיין במפגש",
    goal: "להבין מתי משלמים, להחליט בין בוסט לקמפיין, לבנות קריאייטיב ותקציב, ולבנות קמפיין ראשון יחד, ידנית ואז עם AI.",
    lessonIds: ["paid-1", "paid-9", "paid-4", "basics-5", "paid-7", "paid-8", "paid-5", "paid-2", "paid-3", "paid-10"] },
  { number: 7, title: "סטורי ממומן", format: "מפגש",
    goal: "לבנות סטורי ממומן, ולעשות אתגר סטורי: כל יום משימה שקשורה לנושא השבוע.",
    lessonIds: ["organic-5", "paid-6", "organic-4", "organic-3"],
    extra: { title: "אתגר סטורי של שבוע", subtitle: "שבעה ימים, משימה אחת כל יום, ובסוף [בדקי|בדוק|בודקים] מה עבד", href: "/story-challenge" } },
  { number: 8, title: "מכירות, חוזים ותמחור", format: "מפגש",
    goal: "לנהל שיחת מכירה, לסגור עם הסכם מסודר, ולקבוע את המחיר שלך.",
    lessonIds: ["sales-1", "sales-3", "sales-4", "packages-3", "management-1"] },
];

export const meetingLessons = (m: Meeting) => m.lessonIds.map(id => {
  const l = courseLessons.find(x => x.id === id);
  if (!l) throw new Error(`program: no lesson ${id}`);
  return l;
});

// Feedback on a lesson's written task, worked out on the device from the rules the lesson itself teaches. It does not judge
// style or quality (that takes a mentor or the assistant); it only checks what can be checked, and says so.
export type Check = { ok: boolean; text: string };
const lines = (t: string) => t.split(/\n|(?<=\?)/).map(x => x.trim()).filter(Boolean);

const checks: Record<string, { hint: string; run: (t: string) => Check[] }> = {
  // sales-1: three opening questions; the client should do most of the talking, and price comes later
  "sales-1": {
    hint: "[כתבי|כתוב|כותבים] כאן שלוש שאלות, כל אחת בשורה",
    run: t => {
      const qs = lines(t).filter(x => x.endsWith("?"));
      const closed = qs.filter(q => /^(האם|יש לך|יש לכם|את |אתה |אתם )/.test(q));
      return [
        { ok: qs.length >= 3, text: qs.length >= 3 ? "יש שלוש שאלות. [מוכנה|מוכן|מוכנים] לשיחה." : qs.length ? `יש כרגע ${qs.length === 1 ? "שאלה אחת" : "שתי שאלות"}. משלימים לשלוש, עם סימן שאלה בסוף.` : "עוד לא מצאנו שאלות. כל שאלה מסתיימת בסימן שאלה." },
        { ok: qs.length > 0 && !closed.length, text: !qs.length ? "אחרי שיהיו שאלות נבדוק אם הן פתוחות." : closed.length ? `״${closed[0]}״ היא שאלה שעונים עליה בכן או לא. כדאי להתחיל ב״איך״, ״מה״ או ״ספרו לי״.` : "השאלות פתוחות, והלקוח ידבר יותר ממך." },
        { ok: /תסכל|קשה|מפריע|חסר|תקוע|נתקע|בעיה/.test(t), text: /תסכל|קשה|מפריע|חסר|תקוע|נתקע|בעיה/.test(t) ? "יש שאלה על מה שמפריע. זה הלב של השיחה." : "חסרה שאלה על מה שמפריע, למשל: ״מה הכי מתסכל היום בשיווק?״" },
        { ok: /רוצ|חודשים|יעד|מטרה|להגיע/.test(t), text: /רוצ|חודשים|יעד|מטרה|להגיע/.test(t) ? "יש שאלה על המטרה. ככה יודעים מה להציע." : "חסרה שאלה על המטרה, למשל: ״מה הייתם רוצים שיקרה בעוד שלושה חודשים?״" },
        ...(/מחיר|תקציב|₪|שקל/.test(t) ? [{ ok: false, text: "כדאי להשאיר את המחיר לסוף. בפתיחה רק מבינים." }] : []),
      ];
    },
  },
  // acquisition-2: a name, something specific they saw, one small idea, and an easy question; no price
  "acquisition-2": {
    hint: "[כתבי|כתוב|כותבים] כאן הודעה אחת לעסק אחד",
    run: t => [
      { ok: /^(היי|הי|שלום|אהלן|בוקר טוב|ערב טוב)[ ,]+\S/.test(t.trim()), text: /^(היי|הי|שלום|אהלן|בוקר טוב|ערב טוב)[ ,]+\S/.test(t.trim()) ? "ההודעה פותחת בפנייה אישית." : "[התחילי|התחל|מתחילים] בשם: ״היי נועה״." },
      { ok: /ראיתי|שמתי לב|קראתי|אהבתי|ביקרתי/.test(t), text: /ראיתי|שמתי לב|קראתי|אהבתי|ביקרתי/.test(t) ? "יש משהו אמיתי שראית אצלם." : "חסר משהו ספציפי שראית אצלם. זה מה שמבדיל בין הודעה אישית לפרסומת." },
      { ok: t.trim().endsWith("?"), text: t.trim().endsWith("?") ? "ההודעה נגמרת בשאלה, וקל לענות עליה." : "[תסיימי|תסיים|מסיימים] בשאלה קלה, למשל: ״רוצים שאשלח עוד שני רעיונות כאלה?״" },
      { ok: !/מחיר|₪|שקל|חבילה|מבצע/.test(t), text: /מחיר|₪|שקל|חבילה|מבצע/.test(t) ? "[תוציאי|תוציא|מוציאים] את המחיר. ההודעה הראשונה פותחת שיחה, לא מוכרת." : "אין מחיר ואין לחץ. מצוין." },
      { ok: t.trim().split(/\s+/).length <= 60, text: t.trim().split(/\s+/).length <= 60 ? "האורך טוב לקריאה מהטלפון." : "ההודעה ארוכה. [תקצרי|תקצר|מקצרים] עד שרואים אותה בלי לגלול." },
    ],
  },
};
export const taskCheck = (lessonId: string) => checks[lessonId];

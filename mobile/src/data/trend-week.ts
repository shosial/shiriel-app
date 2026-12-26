// The weekly sheet "נושא השבוע" (Shiriel, 24.12.2026): collect, choose and check, try, film, and a week later the numbers.
// It goes with lesson organic-8, for the student's own field or a client's. Pure text and functions, so the tests can read it.
// The topic is borrowed, never the words, and nothing is taught before it was tried.
export type SheetField = { key: string; label: string; placeholder: string; multiline?: boolean };
export type SheetDay = { id: string; tab: string; title: string; line: string; fields: SheetField[]; checks: string[]; copy?: { title: string; text: string } };
export type Week = { start: string; values: Record<string, string>; done: string[] };

export const days: SheetDay[] = [
  {
    id: "sun", tab: "ראשון", title: "[תאספי|תאסוף|אוספים]", line: "רבע שעה. [תעברי|תעבור|עוברים] על שלושה יוצרים מחו״ל בתחום, [ותרשמי|ותרשום|ורושמים] מה הצליח אצלם השבוע.",
    fields: [
      { key: "area", label: "התחום השבוע", placeholder: "למשל AI לעסקים, או התחום של הלקוח: קפה, כושר, קוסמטיקה" },
      { key: "idea1", label: "נושא ראשון, ואיפה ראית אותו", placeholder: "הנושא במשפט, וקישור" },
      { key: "idea2", label: "נושא שני", placeholder: "הנושא במשפט, וקישור" },
      { key: "idea3", label: "נושא שלישי", placeholder: "הנושא במשפט, וקישור" },
    ],
    checks: ["רשמתי את הנושא במילים שלי, ולא העתקתי טקסט", "ראיתי את הנושא אצל יותר מיוצר אחד"],
  },
  {
    id: "mon", tab: "שני", title: "[בחרי|בחר|בוחרים] [ובדקי|ובדוק|ובודקים]", line: "נושא אחד, שמעניין את מי שרוצים כלקוח. ואז [בדקי|בדוק|בודקים] אותו במקור הראשון.",
    fields: [
      { key: "topic", label: "הנושא שבחרתי", placeholder: "במשפט אחד" },
      { key: "who", label: "את מי זה מעניין, ולמה", placeholder: "למשל בעלי בתי קפה, כי אין להם זמן לעצב" },
      { key: "source", label: "המקור הראשון", placeholder: "קישור להודעה או לאתר של מי שיצר את זה" },
      { key: "unsure", label: "מה עוד לא בטוח", placeholder: "למשל מחיר, עברית, אם זה פתוח בישראל" },
    ],
    checks: ["קראתי את המקור עצמו, ולא רק סרטון עליו", "בדקתי תאריך, מחיר ואם זה עובד בישראל"],
    copy: { title: "הנחיה ל-AI: מה לבדוק לפני שמספרים", text: "הנושא: {topic}. המקור: {source}. מי שיראה את הסרטון: {who}. מה עוד לא בטוח לי: {unsure}.\n\nלרשום מה צריך לבדוק לפני שמפרסמים, ואיפה בודקים כל דבר. להפריד בין מה שכתוב במקור לבין ניחוש. לא להמציא מחירים, תאריכים או תוצאות." },
  },
  {
    id: "tue", tab: "שלישי", title: "[נסי|נסה|מנסים]", line: "[עשי|עשה|עושים] את זה [בעצמך|בעצמנו], על דוגמה אחת מהעסק, [וצלמי|וצלם|ומצלמים] את המסך תוך כדי.",
    fields: [
      { key: "tried", label: "מה ניסיתי", placeholder: "הכלי או הדרך, ועל איזו דוגמה" },
      { key: "worked", label: "מה עבד", placeholder: "מה יצא, במשפט" },
      { key: "failed", label: "מה לא עבד", placeholder: "גם זה חלק מהסרטון" },
      { key: "cost", label: "כמה זה עלה, וכמה זמן לקח", placeholder: "המחיר שראיתי באתר, והתאריך" },
    ],
    checks: ["עשיתי את זה בעצמי, מההתחלה ועד הסוף", "הקלטתי את המסך או צילמתי לפני ואחרי", "לא הכנסתי לכלי פרטים או תמונות של אחרים בלי רשות"],
  },
  {
    id: "wed", tab: "רביעי", title: "[צלמי|צלם|מצלמים]", line: "סרטון אחד, עם הפנים שלך ועם דוגמה מעסק. בסוף [תזמיני|תזמין|מזמינים] לכתוב מילה.",
    fields: [
      { key: "business", label: "סוג העסק בדוגמה", placeholder: "למשל בית קפה שכונתי" },
      { key: "open", label: "המשפט הראשון", placeholder: "למשל: מה הייתי יוצר לאינסטגרם של בית קפה?" },
      { key: "show", label: "מה מראים", placeholder: "לפני, אחרי, ומה עשיתי באמצע" },
      { key: "word", label: "המילה שכותבים בתגובות", placeholder: "מילה אחת קצרה" },
      { key: "gift", label: "מה שולחים למי שכתב", placeholder: "למשל רשימה קצרה או רעיון אחד" },
    ],
    checks: ["רואים ושומעים אותי, ולא רק מסך או אווטאר", "אמרתי מה ניסיתי ומה לא עבד", "סרטון AI שנראה אמיתי מסומן באינסטגרם", "זו דוגמה, ולא נראה כאילו העסק הוא לקוח שלי", "מה שהבטחתי למי שיכתוב כבר מוכן"],
    copy: { title: "הנחיה ל-AI: שלד לסרטון", text: "לעזור לי לסדר סרטון קצר. הנושא: {topic}. ניסיתי: {tried}. עבד: {worked}. לא עבד: {failed}. הדוגמה: {business}. הפתיח שלי: {open}. מראים: {show}. בסוף מזמינים לכתוב ״{word}״ ומקבלים: {gift}.\n\nלהציע שלד של חמישה משפטים קצרים, במילים פשוטות, שאפשר לומר בקול. להשתמש רק במה שכתבתי. לא להבטיח תוצאות, ולא לכתוב כמו יוצר אחר." },
  },
  {
    id: "num", tab: "מספרים", title: "שבוע אחרי: מה עבד", line: "[תמלאי|תמלא|ממלאים] שבוע אחרי שהסרטון עלה. פניות חשובות יותר מצפיות.",
    fields: [
      { key: "views", label: "צפיות", placeholder: "מהתובנות באינסטגרם" },
      { key: "saves", label: "שמירות ושיתופים", placeholder: "ביחד" },
      { key: "comments", label: "כמה כתבו את המילה", placeholder: "בתגובות" },
      { key: "talks", label: "כמה שיחות נפתחו", placeholder: "בהודעות, עם אנשים שמתאימים" },
      { key: "learned", label: "מה עושים עם זה", placeholder: "[חזרי|חזור|לחזור], [תשני|תשנה|לשנות] דבר אחד, או לעזוב" },
    ],
    checks: ["עניתי לכל מי שכתב", "השוויתי לשבועות הקודמים שלי, ולא ליוצר אחר"],
  },
];

const shift = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const weekday = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();
// the week runs Sunday to Saturday, and is named by its Sunday
export const sundayOf = (iso: string) => shift(iso, -weekday(iso));
export const weekBefore = (sunday: string) => shift(sunday, -7);
// the sheet opens on today's part; from Thursday on, filming is what may still be open
export const dayFor = (iso: string) => days[Math.min(weekday(iso), 3)].id;
export const isEmpty = (w?: Week) => !w || !(Object.values(w.values).some(v => v.trim()) || w.done.length);
// a week that was worked on, is over, and has no numbers yet
export const waitsForNumbers = (weeks: Week[], sunday: string) => weeks.filter(w => w.start < sunday && w.values.topic?.trim() && !w.values.views?.trim()).sort((a, b) => b.start.localeCompare(a.start))[0];

const labels = Object.fromEntries(days.flatMap(d => d.fields.map(f => [f.key, f.label])));
export const fillSheet = (text: string, values: Week["values"]) => text.replace(/\{(\w+)\}/g, (_, k) => values[k]?.trim() || `[${labels[k]}]`);

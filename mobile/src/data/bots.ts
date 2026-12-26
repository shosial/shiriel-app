// Ready bots for ManyChat (Shiriel, 24.12.2026: "a ready template plus a lesson"): three conversations, written in full.
// The student fills in a few details, and every message is ready to copy. Pure text and functions, so the tests can read it.
// installLink: a one-tap template link made in Shiriel's ManyChat account. Empty until it exists, and the screen says so.
export type BotField = { key: string; label: string; placeholder: string; start?: string; ltr?: boolean };
// table: rows to paste into a spreadsheet (the first row is the headers)
export type BotStep = { title: string; where: string; texts: string[]; table?: string[][]; buttons?: string[]; note?: string };
export type Bot = { id: string; tab: string; title: string; line: string; when: string; fields: BotField[]; steps: BotStep[]; installLink?: string };

const business: BotField = { key: "business", label: "שם העסק", placeholder: "למשל סטודיו נועה" };

export const bots: Bot[] = [
  {
    id: "guide", tab: "מדריך", title: "כותבים מילה, מקבלים מדריך",
    line: "מתאים לסרטון שנותן טיפ, ומציע עוד קצת למי שרוצה.",
    when: "כשיש לך משהו קטן לתת: מדריך, רשימה או סרטון.",
    fields: [
      { key: "word", label: "המילה שכותבים בתגובות", placeholder: "מילה אחת קצרה", start: "מדריך" },
      { key: "gift", label: "מה מקבלים", placeholder: "למשל 5 רעיונות לצילום בעסק" },
      { key: "link", label: "הקישור", placeholder: "https://", ltr: true },
    ],
    steps: [
      { title: "מה כותבים בסרטון", where: "בכיתוב של הסרטון, וגם [תגידי|תגיד|אומרים] את זה בקול", texts: ["רוצה {gift}? לכתוב ״{word}״ בתגובות, ואשלח לך בפרטי."] },
      { title: "תגובה מתחת לסרטון", where: "התגובה הציבורית. כמה נוסחים, כדי שלא כולם יקבלו אותו דבר", texts: ["שלחתי לך בפרטי", "זה מחכה לך בהודעות", "נשלח! שווה להציץ גם בבקשות ההודעה"] },
      { title: "הודעה ראשונה בפרטי", where: "ההודעה הפותחת. הקישור נשלח רק אחרי שלוחצים", texts: ["היי! ביקשת {gift}. לשלוח לך?"], buttons: ["כן, לשלוח לי"] },
      { title: "ההודעה עם הקישור", where: "אחרי הלחיצה על הכפתור", texts: ["הנה זה: {gift}. כדאי לשמור, כדי שיהיה קל לחזור אליו."], buttons: ["לפתיחה"], note: "בכפתור ״לפתיחה״ שמים את הקישור: {link}" },
      { title: "שאלה שפותחת שיחה", where: "מיד אחרי הקישור. מכאן [תעני|תענה|עונים] בעצמך", texts: ["ורק כדי שאדע איך לעזור: איזה עסק יש לך?"], note: "כאן הבוט מסיים. את התשובה קורא אדם, ולא מכונה." },
    ],
  },
  {
    id: "price", tab: "מחירון", title: "שואלים על מחיר, מקבלים תשובה מסודרת",
    line: "מתאים לעסק ששואלים אותו ״כמה זה עולה?״ שוב ושוב.",
    when: "כשיש שני שירותים עיקריים, ומחיר התחלתי ברור לכל אחד.",
    fields: [
      { key: "word", label: "המילה ששולחים בפרטי", placeholder: "מילה אחת קצרה", start: "מחיר" },
      business,
      { key: "service1", label: "שירות ראשון", placeholder: "למשל צילום ליום אחד" },
      { key: "price1", label: "מחיר התחלתי לשירות הראשון", placeholder: "בשקלים, מה שהלקוח משלם בפועל" },
      { key: "service2", label: "שירות שני", placeholder: "למשל ניהול חודשי" },
      { key: "price2", label: "מחיר התחלתי לשירות השני", placeholder: "בשקלים, מה שהלקוח משלם בפועל" },
    ],
    steps: [
      { title: "מתי הבוט עונה", where: "מילת מפתח בהודעה פרטית", texts: ["{word}"], note: "כדאי להוסיף גם ״מחירון״ ו״כמה עולה״, אם זה מה שכותבים לך." },
      { title: "שאלה אחת לפני המחיר", where: "ההודעה הראשונה", texts: ["היי, כאן {business}. כדי לתת לך תשובה מדויקת, מה מתאים לך?"], buttons: ["{service1}", "{service2}", "עוד לא ברור לי"] },
      { title: "תשובה לשירות הראשון", where: "אחרי הכפתור הראשון", texts: ["{service1}: המחיר מתחיל מ-{price1} ש״ח. המחיר הסופי תלוי במה שצריך, ואומרים אותו לפני שמתחילים."], buttons: ["רוצה לדבר על זה"] },
      { title: "תשובה לשירות השני", where: "אחרי הכפתור השני", texts: ["{service2}: המחיר מתחיל מ-{price2} ש״ח. המחיר הסופי תלוי במה שצריך, ואומרים אותו לפני שמתחילים."], buttons: ["רוצה לדבר על זה"] },
      { title: "כשעוד לא ברור, או כשרוצים לדבר", where: "אחרי ״עוד לא ברור לי״ ואחרי ״רוצה לדבר על זה״", texts: ["בשמחה. אפשר לכתוב לי כאן במשפט אחד מה צריך, ואענה לך בעצמי."], note: "מכאן עונה אדם. כדאי להדליק התראות, כדי לא לפספס." },
    ],
  },
  {
    id: "call", tab: "שיחה", title: "משאירים פרטים, וקובעים שיחה",
    line: "מתאים לעסק שסוגר בטלפון או בפגישה.",
    when: "כשיש לך זמן לחזור לכל מי שהשאיר פרטים.",
    fields: [
      { key: "word", label: "המילה ששולחים בפרטי", placeholder: "מילה אחת קצרה", start: "שיחה" },
      business,
      { key: "hours", label: "מתי חוזרים לאנשים", placeholder: "למשל ראשון עד חמישי, 10:00 עד 16:00" },
    ],
    steps: [
      { title: "מתי הבוט עונה", where: "מילת מפתח בהודעה פרטית, או בתגובה לסטורי", texts: ["{word}"] },
      { title: "פתיחה", where: "ההודעה הראשונה", texts: ["היי, כאן {business}. נשמח לדבר! שתי שאלות קצרות, ונחזור אליך."], buttons: ["אפשר להתחיל"] },
      { title: "שם", where: "שאלה ששומרת את התשובה (Data Collection)", texts: ["איך קוראים לך?"] },
      { title: "טלפון", where: "שאלה ששומרת את התשובה, מסוג טלפון", texts: ["ולאיזה מספר לחזור? הוא ישמש אותנו רק כדי לחזור אליך בקשר לפנייה הזאת."], note: "[תבקשי|תבקש|מבקשים] רק מה שצריך, [ותעמדי|ותעמוד|ועומדים] במה שכתוב: [אל תוסיפי|אל תוסיף|לא מוסיפים] את המספר לרשימת תפוצה." },
      { title: "סיום", where: "אחרי ששתי התשובות נשמרו", texts: ["תודה, קיבלנו. נחזור אליך: {hours}. אם משהו דחוף, אפשר לכתוב כאן."], note: "הבוט לא קובע את השיחה במקומך. פעם ביום [תעברי|תעבור|עוברים] על מי שהשאיר פרטים, [וחזרי|וחזור|וחוזרים]." },
    ],
  },
];

export const botChecks = [
  "חשבון האינסטגרם שלי מקצועי, ומחובר למאניצ׳אט",
  "העתקתי את כל ההודעות והכפתורים, לפי הסדר",
  "לחצתי על כל כפתור ועל כל קישור, והם עובדים",
  "ניסיתי מחשבון אחר, וההודעה הגיעה",
  "קבעתי שעה קבועה ביום לקרוא את ההודעות ולענות בעצמי",
];

export type BotValues = Record<string, string>;
// what the student wrote, or the starting word; undefined when still empty
export const valueOf = (bot: Bot, key: string, values: BotValues) => {
  const f = bot.fields.find(x => x.key === key);
  const shared = key === "business" ? key : `${bot.id}.${key}`;
  return (values[shared] ?? f?.start ?? "").trim() || undefined;
};
export const storeKey = (bot: Bot, key: string) => (key === "business" ? key : `${bot.id}.${key}`);
// a missing detail stays in square brackets with its name, so nobody sends a half message without noticing
export const fill = (bot: Bot, text: string, values: BotValues) =>
  text.replace(/\{(\w+)\}/g, (_, key) => valueOf(bot, key, values) ?? `[${bot.fields.find(f => f.key === key)?.label ?? key}]`);
export const missing = (bot: Bot, values: BotValues) => bot.fields.filter(f => !valueOf(bot, f.key, values));

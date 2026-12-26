// The client work system (docs/client-system.md): message templates for every moment with a client, the fixed
// work week for all clients together, and a demo board of this week across clients with capacity in hours.
// Templates use {placeholders} that the user fills. The sender speaks in the form of address they chose (data/address.ts):
// "[מצרפת|מצרף|הנה]", and with no choice in words that fit everyone. The client is always addressed in words that fit everyone.

export type TemplateGroup = "sale" | "start" | "week" | "money" | "hard";
export const templateGroups: { key: TemplateGroup; label: string }[] = [
  { key: "sale", label: "אחרי שיחת מכירה" },
  { key: "start", label: "פתיחה עם לקוח חדש" },
  { key: "week", label: "השגרה השבועית" },
  { key: "money", label: "תשלומים" },
  { key: "hard", label: "רגעים לא נעימים" },
];

export type Template = { id: string; group: TemplateGroup; title: string; when: string; text: string };
export const templates: Template[] = [
  { id: "call-summary", group: "sale", title: "סיכום שיחת מכירה", when: "באותו יום, שעה אחרי השיחה",
    text: "היי {שם}, תודה על השיחה היום!\nמה שהבנתי: {המצב היום במילים של הלקוח}.\nהמטרה: {מטרה, עם מספר}.\nההצעה שלי: {החבילה בשורה אחת}.\nהצעת מחיר מסודרת מחכה כאן: {קישור}.\nנדבר ב-{יום ושעה}?" },
  { id: "follow-1", group: "sale", title: "מעקב ראשון", when: "יומיים אחרי ההצעה",
    text: "היי {שם}, הספקת לעבור על ההצעה? אם יש משהו שכדאי שאסביר, אני כאן." },
  { id: "follow-2", group: "sale", title: "מעקב שני, עם ערך", when: "שבוע אחרי ההצעה",
    text: "היי {שם}, חשבתי על העסק שלך וראיתי רעיון לסרטון שיכול לעבוד מצוין: {רעיון בשורה}. מה דעתך?" },
  { id: "close-loop", group: "sale", title: "סוגרים את המעגל", when: "שבועיים אחרי ההצעה, אם אין תשובה",
    text: "היי {שם}, [אני מבינה שזה אולי|אני מבין שזה אולי|אולי זה] לא הזמן הנכון. אם יתאים לחזור לזה בהמשך, אני כאן ואשמח. בהצלחה בינתיים!" },
  { id: "contract", group: "sale", title: "שליחת הסכם", when: "מיד אחרי ה״כן״",
    text: "איזה כיף, {שם}! [אני מצרפת את|אני מצרף את|הנה] ההסכם שדיברנו עליו, הכול כמו שסיכמנו: {קישור לחתימה}.\nאחרי החתימה והתשלום הראשון נקבע את שיחת הפתיחה." },
  { id: "welcome", group: "start", title: "הודעת פתיחה ונוהל עבודה", when: "אחרי חתימה ותשלום",
    text: "ברוכים הבאים, {שם}! כדי שהכול יעבוד חלק:\n• שאלות ועדכונים: כאן בוואטסאפ\n• אישור תוכן: בקישור האישור, כל יום {יום אישורים}\n• קבצים: בתיקייה המשותפת {קישור}\n• שעות מענה: {ימים ושעות}, תשובה תוך יום עבודה. דחוף באמת? להתקשר.\n• עדכון שבועי: כל יום {יום}.\nהצעד הבא: שאלון היכרות קצר {קישור}, ושיחת יעדים ב-{תאריך}." },
  { id: "access", group: "start", title: "בקשת גישה לחשבונות", when: "בשבוע הראשון",
    text: "כדי שאוכל להתחיל, צריך לתת לי גישה דרך הניהול העסקי של מטא, כשותף. לא צריך לשלוח סיסמה. הנה הסבר קצר עם תמונות: {קישור}. אם משהו לא מסתדר, נעשה את זה יחד בשיחה של 5 דקות." },
  { id: "approve", group: "week", title: "התוכן מוכן לאישור", when: "ביום האישורים",
    text: "היי {שם}, התוכן לשבוע הבא מוכן לאישור: {קישור}.\nאפשר לאשר או לכתוב תיקון ליד כל פריט, עד {יום ושעה}. תיקון אחד לכל פריט כלול." },
  { id: "approve-reminder", group: "week", title: "תזכורת לאישור", when: "יום אחרי, אם עוד לא אישרו",
    text: "תזכורת קטנה: התוכן מחכה לאישור שלך {קישור}. בלי אישור עד {שעה} נדחה את הפרסום ביום." },
  { id: "weekly", group: "week", title: "עדכון שבועי", when: "כל שבוע, באותו יום",
    text: "עדכון שבועי\nעלה השבוע: {מה עלה}.\nמחכה לאישור שלך: {מה}.\nמספר אחד: {למשל 7 פניות חדשות השבוע}.\nבשבוע הבא: {מה מתוכנן}." },
  { id: "report", group: "week", title: "הדוח החודשי", when: "בסוף כל חודש",
    text: "היי {שם}, הדוח של {חודש} מוכן: {קישור}.\nבשורה אחת: {השורה התחתונה}.\nמה עושים בחודש הבא: {צעד}. נקבע 15 דקות לעבור עליו?" },
  { id: "pay-before", group: "money", title: "תזכורת לפני תשלום", when: "יומיים לפני מועד התשלום",
    text: "היי {שם}, רק תזכורת שהתשלום של {חודש} יוצא ב-{תאריך}. החשבונית כאן: {קישור}. תודה!" },
  { id: "pay-late", group: "money", title: "תשלום באיחור", when: "יומיים אחרי המועד",
    text: "היי {שם}, נראה לי שהתשלום של {חודש} עוד לא הגיע. אפשר לבדוק? הנה הקישור לתשלום: {קישור}." },
  { id: "price-up", group: "money", title: "עדכון מחיר", when: "חודש לפני, פעם בשנה",
    text: "היי {שם}, רציתי לעדכן מראש: מ-{תאריך} המחיר החודשי יהיה {מחיר חדש}. זה בגלל {סיבה קצרה, למשל עוד רילס בחודש}. נשמח לדבר על זה אם צריך." },
  { id: "weak-month", group: "hard", title: "חודש חלש", when: "לפני הדוח, לא אחריו",
    text: "היי {שם}, חשוב לי להגיד בכנות: החודש {מה לא עבד}. מה שלמדנו: {תובנה}. מה עושים עכשיו: {שינוי}. אעדכן אותך כבר בשבוע הבא איך זה הולך." },
  { id: "scope", group: "hard", title: "בקשה מחוץ לחבילה", when: "כשמבקשים משהו שלא כלול",
    text: "רעיון מעולה! זה לא חלק מהחבילה הנוכחית, אבל אפשר להוסיף את זה ב-{מחיר}, או להחליף את זה במשהו אחר מהחודש. מה מתאים לך?" },
  { id: "after-hours", group: "hard", title: "הודעה אוטומטית אחרי שעות", when: "בוואטסאפ ביזנס, מחוץ לשעות",
    text: "היי! קיבלתי את ההודעה ואחזור אליך מחר עד {שעה}. אם זה דחוף באמת (למשל מודעה עם טעות), אפשר להתקשר." },
  { id: "goodbye", group: "hard", title: "סיום עבודה בטוב", when: "כשלקוח עוזב או שמסיימים",
    text: "היי {שם}, תודה על התקופה יחד! [אני מצרפת|אני מצרף|הנה] סיכום של מה עשינו ואיפה כדאי להמשיך: {קישור}. הגישות שלי יוסרו עד {תאריך}. אם יתאים לחזור בהמשך, אני כאן." },
];

// the fixed week: one kind of work a day for all clients together
export const workWeek = [
  { day: "ראשון", what: "תכנון לכל הלקוחות", detail: "גאנט התוכן לשבוע הבא" },
  { day: "שני", what: "יצירה", detail: "כתיבה וצילום" },
  { day: "שלישי", what: "יצירה", detail: "עריכה" },
  { day: "רביעי", what: "אישורים", detail: "כל הלקוחות מקבלים קישור לאישור" },
  { day: "חמישי", what: "פרסום ועדכונים", detail: "תזמון, עדכון שבועי, מבט על המספרים" },
];

export type WeekStage = "plan" | "create" | "approve" | "live";
export const weekStages: { key: WeekStage; label: string }[] = [
  { key: "plan", label: "תכנון" }, { key: "create", label: "יצירה" }, { key: "approve", label: "אישור" }, { key: "live", label: "פורסם" },
];
export type Health = "ok" | "risk" | "stuck";
export const healthLabel: Record<Health, string> = { ok: "בזמן", risk: "בסיכון", stuck: "תקוע" };

// demo: this week for the demo user's clients (the closed leads in demo.ts). waiting = who the next step is on.
export const clientBoard = [
  { id: "l4", name: "יואב פרץ", business: "חנות אופניים", stage: "approve" as WeekStage, waiting: "client" as const, next: "מחכה לאישור 6 פריטים מאתמול", health: "ok" as Health, hours: 9 },
  { id: "l5", name: "רוני שמש", business: "מאפייה", stage: "create" as WeekStage, waiting: "me" as const, next: "לערוך 3 רילס · התשלום של נובמבר באיחור", health: "risk" as Health, hours: 11 },
];

// capacity: 3 hours a day, 5 days, about 20 work days; one hour a day goes to finding clients and learning
export const capacity = { hoursPerDay: 3, days: 20, forGrowth: 1 };
export const clientHours = (capacity.hoursPerDay - capacity.forGrowth) * capacity.days;

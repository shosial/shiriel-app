// "תיק העבודות שלי" (24.12.2026): the assets a student leaves the path with, so they can sell and not only know.
// In the order of the ten stages (data/training.ts). number: this line is not finished without a number in it.
// Each asset is a short form with the parts taught in its lesson; it is kept on this device and can be sent as text.
import { createStore } from "./store";

export type AssetId = "business" | "identity" | "numbers" | "diagnosis" | "message" | "strategy" | "works" | "campaign" | "script" | "offer" | "results" | "recommendation" | "packages";
export type Asset = { id: AssetId; title: string; line: string; lessonId: string; fields: { key: string; label: string; hint: string; number?: boolean }[] };

export const assets: Asset[] = [
  { id: "business", title: "אפיון העסק שלי", line: "השאלון שנותנים ללקוח, והפעם עליך", lessonId: "strategy-6", fields: [
    { key: "offer", label: "מה העסק שלי נותן", hint: "במשפט אחד, גם אם עוד לא מדויק" },
    { key: "who", label: "למי", hint: "איזה עסקים, ומה הכי מפריע להם" },
    { key: "strong", label: "במה אני [טובה|טוב|טוב/ה], ומה קשה לי", hint: "החוזקה אומרת מה להציע, הקושי אומר מה לבנות" },
    { key: "now", label: "איפה העסק היום", hint: "כמה לקוחות, כמה פניות בחודש. גם 0 הוא מספר", number: true },
    { key: "goal", label: "לאן רוצים להגיע, ועד מתי", hint: "למשל: 3 לקוחות קבועים עד הקיץ", number: true },
    { key: "step", label: "הצעד של השבוע", hint: "דבר אחד קטן" },
  ] },
  { id: "identity", title: "המשפט שלי", line: "מה התפקיד שלך מול בעל עסק, בארבע שורות", lessonId: "mindset-3", fields: [
    { key: "who", label: "למי אני [עוזרת|עוזר|עוזר/ת]", hint: "איזה עסקים, ולמה דווקא הם" },
    { key: "change", label: "מה משתנה אצלם", hint: "התוצאה, לא הפעולות" },
    { key: "start", label: "ממה אני [מתחילה|מתחיל|מתחיל/ה]", hint: "למשל: קודם מבינים איפה הכסף נתקע" },
    { key: "no", label: "מה אני [אומרת|אומר|אומר/ת] לעצמי אחרי סירוב", hint: "משפט אחד, והפעולה שבאה אחריו" },
  ] },
  { id: "numbers", title: "דף המספרים", line: "איך עסק אחד מרוויח, ומה צריך לזוז", lessonId: "finance-4", fields: [
    { key: "business", label: "העסק, ומה הכי משתלם לו למכור", hint: "העסק שלך. אם עוד אין לך מחיר, עסק [שאת מכירה|שאתה מכיר|שמכירים]" },
    { key: "left", label: "כמה נשאר ממכירה אחת", hint: "מחיר פחות עלות", number: true },
    { key: "even", label: "כמה מכירות מכסות את החודש", hint: "הוצאות קבועות חלקי מה שנשאר ממכירה", number: true },
    { key: "cost", label: "כמה עולה להביא לקוח", hint: "כל הוצאות השיווק חלקי הלקוחות החדשים", number: true },
    { key: "move", label: "המספר שצריך לזוז", hint: "מכמה לכמה, ועד מתי", number: true },
  ] },
  { id: "diagnosis", title: "אבחון העסק שלי", line: "מה תקוע אצלך, ומה המספר שצריך לזוז", lessonId: "strategy-8", fields: [
    { key: "business", label: "מה הכי משתלם לי למכור", hint: "שירות אחד, לא רשימה" },
    { key: "customer", label: "הלקוח שלי", hint: "איזה עסק קונה, ומה קורה אצלו רגע לפני" },
    { key: "stuck", label: "איפה זה נתקע אצלי", hint: "לא רואים אותי, רואים ולא פונים, או מדברים ולא סוגרים" },
    { key: "number", label: "המספר שצריך לזוז", hint: "למשל: מ-0 פניות בשבוע ל-3, עד סוף החודש", number: true },
    { key: "offer", label: "ההצעה שלי במשפט אחד", hint: "למי, מה משתנה אצלו, ואיך" },
    { key: "first", label: "הצעד הראשון", hint: "דבר אחד שעושים כבר השבוע" },
  ] },
  { id: "message", title: "דף מסר", line: "קודם לעסק שלך: למי מדברים, ומה גורם להם לעצור", lessonId: "copywriting-1", fields: [
    { key: "who", label: "למי מדברים", hint: "איזה אדם, באיזה רגע ביום שלו" },
    { key: "pain", label: "מה כואב לו", hint: "במילים שהוא עצמו היה אומר" },
    { key: "hooks", label: "שלושה פתיחים", hint: "כל אחד בשורה, מתוך הכאב" },
    { key: "ask", label: "ההזמנה לפנות", hint: "פעולה אחת קלה" },
  ] },
  { id: "strategy", title: "אסטרטגיה לדוגמה", line: "עמוד אחד. קודם לעסק שלך, ואז לעסק אמיתי שמכירים", lessonId: "strategy-7", fields: [
    { key: "who", label: "הלקוח האידיאלי והבעיה שלו", hint: "במילים שלו" },
    { key: "goal", label: "היעד, במספר", hint: "למשל: מ-2 קבוצות בחודש ל-6", number: true },
    { key: "rivals", label: "מה המתחרים עושים", hint: "שלוש שורות, ממה שבדקת בעצמך" },
    { key: "different", label: "במה העסק שונה", hint: "משפט אחד" },
    { key: "content", label: "שלושה כיווני תוכן", hint: "כל אחד מחובר ליעד" },
  ] },
  { id: "works", title: "שלוש עבודות לדוגמה", line: "גם לפני לקוח ראשון", lessonId: "acquisition-1", fields: [
    { key: "one", label: "עבודה ראשונה", hint: "מה הבעיה הייתה, מה עשית, וקישור" },
    { key: "two", label: "עבודה שנייה", hint: "מה הבעיה הייתה, מה עשית, וקישור" },
    { key: "three", label: "עבודה שלישית", hint: "מה הבעיה הייתה, מה עשית, וקישור" },
  ] },
  { id: "campaign", title: "דוח קמפיין והחלטה", line: "מה המספרים אומרים, ומה עושים מחר", lessonId: "paid-8", fields: [
    { key: "worth", label: "כמה שווה פנייה לעסק", hint: "לפי מה שלקוח משאיר, וכמה פניות נסגרות", number: true },
    { key: "result", label: "מה קרה השבוע", hint: "כמה הוצא, כמה פניות, וכמה עלתה כל אחת. אפשר גם נתוני תרגול", number: true },
    { key: "learned", label: "מה הבנו", hint: "משפט אחד" },
    { key: "tomorrow", label: "מה עושים מחר בבוקר", hint: "מה מגדילים, מה עוצרים, מה משנים" },
  ] },
  { id: "script", title: "תסריט שיחה", line: "השיחה שלך, במילים שלך", lessonId: "sales-1", fields: [
    { key: "open", label: "פתיחה", hint: "מה יקרה בשיחה, במשפט" },
    { key: "ask", label: "שלוש שאלות", hint: "מה המצב, מה מפריע, לאן רוצים להגיע" },
    { key: "mirror", label: "סיכום במילים של הלקוח", hint: "״אם הבנתי נכון...״" },
    { key: "price", label: "איך אני [אומרת|אומר|אומר/ת] מחיר", hint: "ליד המטרה של הלקוח, בלי ״אבל״" },
    { key: "expensive", label: "מה אני עונה ל״יקר לי״", hint: "שאלה אחת, ברוגע" },
    { key: "next", label: "הצעד הבא", hint: "עם יום ושעה" },
  ] },
  { id: "offer", title: "הצעה כתובה", line: "עמוד אחד שפותח במטרה, לא במחיר", lessonId: "sales-5", fields: [
    { key: "goal", label: "המטרה של הלקוח", hint: "במילים שלו, עם מספר", number: true },
    { key: "in", label: "מה כלול", hint: "במספרים: כמה, מה, וכל כמה זמן" },
    { key: "out", label: "מה לא כלול", hint: "למשל תקציב מודעות" },
    { key: "price", label: "המחיר", hint: "מספר אחד ברור, לפי המחירון שלך", number: true },
    { key: "next", label: "הצעד הבא", hint: "עד מתי ההצעה בתוקף, ומתי מתחילים" },
  ] },
  { id: "results", title: "תוצאה מתועדת", line: "לפני, אחרי, ומה עשית באמצע", lessonId: "client-work-2", fields: [
    { key: "before", label: "לפני", hint: "המספר ביום [שהתחלת|שהתחלתם]", number: true },
    { key: "did", label: "מה עשית", hint: "שתיים או שלוש פעולות" },
    { key: "after", label: "אחרי", hint: "המספר עכשיו, ותוך כמה זמן", number: true },
  ] },
  { id: "recommendation", title: "המלצה", line: "במילים של הלקוח, עם אישור להציג", lessonId: "acquisition-1", fields: [
    { key: "text", label: "מה הלקוח כתב", hint: "להדביק מילה במילה" },
    { key: "who", label: "מי כתב, והאם אישר להציג", hint: "למשל: אושר בהודעה, 24.12" },
  ] },
  { id: "packages", title: "שלוש החבילות שלי", line: "מה מקבלים, מה לא, ובכמה", lessonId: "packages-2", fields: [
    { key: "small", label: "החבילה הקטנה", hint: "מה כלול, מה לא, ומחיר", number: true },
    { key: "middle", label: "החבילה המומלצת", hint: "מה כלול, מה לא, ומחיר", number: true },
    { key: "full", label: "החבילה המלאה", hint: "מה כלול, מה לא, ומחיר", number: true },
    { key: "terms", label: "תנאים", hint: "מתי גובים, לכמה זמן, וכמה תיקונים" },
  ] },
];
export const findAsset = (id: string) => assets.find(a => a.id === id);

type Filled = Partial<Record<AssetId, Record<string, string>>>;
export const portfolio = createStore<{ filled: Filled }>("portfolio", { filled: {} });
export const saveAsset = (id: AssetId, values: Record<string, string>) => portfolio.set({ filled: { ...portfolio.get().filled, [id]: values } });
export const isReady = (id: AssetId, filled: Filled) => findAsset(id)!.fields.every(f => filled[id]?.[f.key]?.trim());
export const assetText = (a: Asset, values: Record<string, string>) => [a.title, ...a.fields.filter(f => values[f.key]?.trim()).map(f => `${f.label}: ${values[f.key].trim()}`)].join("\n\n");

// what is still missing, by rules that can be checked: an empty line, or a line that needs a number and has none
export const missing = (a: Asset, values: Record<string, string>) => a.fields.flatMap(f => {
  const v = values[f.key]?.trim();
  return !v ? [`חסר: ${f.label}`] : f.number && !/\d/.test(v) ? [`כדאי להוסיף מספר ב״${f.label}״. בלי מספר קשה להראות תוצאה.`] : [];
});

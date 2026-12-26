// "בדיקת קמפיין" (Shiriel, 24.12.2026): does the campaign pay for itself? Works on the phone with numbers typed by hand.
// The same rules stand in the business dashboard (the "קמפיינים" sheet). Compares only with the user's own numbers, never with market averages.
export type CampaignNumbers = { spent?: number; leads?: number; closed?: number; income?: number; service?: number; running: boolean };
export type CampaignResult = {
  state: "missing" | "stop" | "change" | "keep" | "grow";
  title: string; why: string; next: string;
  perLead?: number; perClient?: number; left?: number; back?: number; most?: number;
};

export const fewClients = 3; // under this, one client changes the whole picture

const nis = (n: number) => `${Math.round(n).toLocaleString("en-US")} ₪`;

export function checkCampaign({ spent, leads, closed, income, service = 0, running }: CampaignNumbers): CampaignResult {
  if (!spent || leads === undefined || closed === undefined || (closed > 0 && income === undefined))
    return { state: "missing", title: "חסר עוד מספר", why: "כדי לדעת אם הקמפיין משתלם צריך ארבעה: כמה יצא, כמה פנו, כמה סגרו וכמה שילמו.", next: "כמה יצא וכמה פנו כתוב במנהל המודעות. כמה סגרו וכמה שילמו יודעים רק אצלך." };
  if (closed > leads)
    return { state: "missing", title: "משהו לא מסתדר במספרים", why: "כתוב שסגרו יותר אנשים ממה שפנו.", next: "[בדקי|בדוק|לבדוק] שוב כמה פניות הגיעו מהקמפיין הזה." };
  const paid = closed ? income ?? 0 : 0;
  const cost = closed ? service : 0;
  const left = paid - cost - spent;
  const numbers = { perLead: leads ? spent / leads : undefined, perClient: closed ? spent / closed : undefined, left, back: paid / spent, most: closed ? (paid - cost) / closed : undefined };
  if (!leads)
    return { ...numbers, state: "change", title: "אין פניות", why: `יצאו ${nis(spent)}, ואף אחד עוד לא פנה.`, next: "[בדקי|בדוק|לבדוק] את המודעה, את הקהל ואת הטופס או הדף. [תשני|תשנה|משנים] דבר אחד, ואז [בדקי|בדוק|בודקים] שוב." };
  if (!closed)
    return { ...numbers, state: "change", title: "יש פניות, ואין סגירות", why: `כל פנייה עלתה ${nis(spent / leads)}, אבל אף אחת עוד לא נסגרה.`, next: "לפני שמוסיפים תקציב, [בדקי|בדוק|בודקים] את השיחות: תוך כמה זמן חזרת אליהם, ואם הם באמת מתאימים." };
  if (left < 0)
    return { ...numbers, state: "stop", title: running ? "לעצור ולבדוק" : "הסתיים בהפסד", why: `כל לקוח עלה ${nis(spent / closed)}, והשאיר ${nis((paid - cost) / closed)}.`, next: running ? "[תעצרי|תעצור|עוצרים] לפני שיוצא עוד כסף. אם הלקוחות נשארים וישלמו שוב, [בדקי|בדוק|בודקים] שוב אחרי התשלום הבא." : "[אל תחזרי|אל תחזור|לא חוזרים] עליו כמו שהוא. [בחרי|בחר|בוחרים] דבר אחד לשנות: ההצעה, הקהל או המחיר." };
  if (closed < fewClients)
    return { ...numbers, state: "keep", title: "החזיר את עצמו, ועוד מוקדם לדעת", why: `נשארו ${nis(left)}, אבל זה מבוסס על ${closed === 1 ? "לקוח אחד" : "שני לקוחות"}.`, next: running ? "[תמשיכי|תמשיך|ממשיכים] באותו תקציב, [ובדקי|ובדוק|ובודקים] שוב אחרי עוד כמה סגירות." : "אפשר לחזור עליו, באותו תקציב." };
  return { ...numbers, state: "grow", title: "הקמפיין משתלם", why: `אחרי הכול נשארו ${nis(left)}. כל לקוח עלה ${nis(spent / closed)}, והשאיר ${nis((paid - cost) / closed)}.`, next: running ? "אפשר להעלות תקציב, לאט, [ובדקי|ובדוק|ולבדוק] שוב אחרי שבוע שהלקוח הבא לא התייקר." : "אפשר להעלות אותו שוב, [ובדקי|ובדוק|ולבדוק] שהמחיר ללקוח נשאר דומה." };
}

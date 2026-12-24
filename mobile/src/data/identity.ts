// Who the student is becoming (Shiriel, 24.12.2026): a growth partner who sees the whole business, not a freelancer looking
// for clients. One line a day under the greeting; after a few quiet days, a way back without guilt.
const lines = [
  "לא מחפשים לקוחות. נהיים שותפים לצמיחה של עסקים.",
  "קודם מבינים איפה הכסף נתקע. אחר כך נוגעים בתוכן.",
  "בעל עסק קטן צריך אדם אחד שרואה את כל התמונה.",
  "הטכניקה היא הידיים. האסטרטגיה היא הראש.",
  "סירוב אחד הוא התחלה של שיחה, לא תשובה עליך.",
  "אומרים מחיר כמו עובדה, ואז שותקים רגע.",
  "משווים רק לעצמי של השבוע שעבר.",
];
export const identityLine = (day: string) => lines[Math.floor(Date.parse(`${day}T12:00:00Z`) / 86400000) % lines.length];
export const comeback = "היו כמה ימים שקטים, וזה קורה לכולם. צעד קטן אחד מחזיר לקצב.";

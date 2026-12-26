// The taste of the community and the lives (screens/together.tsx). EXAMPLES, shown as such: the topics come from the
// lessons, and the conversation is made up. Replace with Shiriel's real schedule and with messages students approved.
export const lives = [
  { week: "השבוע", time: "18:00", title: "מה עונים כשמבקשים מחיר", line: "תרגול על הודעות אמיתיות שמביאים ללייב" },
  { week: "שבוע הבא", time: "18:00", title: "ההודעה הראשונה לעסק", line: "[כתבי|כתוב|כותבים] יחד, [ושלחי|ושלח|ושולחים] עוד בזמן הלייב" },
  { week: "בעוד שבועיים", time: "18:00", title: "סטורי בלי להתבייש", line: "איך מופיעים בפעם הראשונה, בצעדים קטנים" },
  { week: "בעוד 3 שבועות", time: "18:00", title: "שאלות ותשובות", line: "כל מה שנתקע החודש" },
];

export const talk: { who: string; text: string; reply?: boolean }[] = [
  { who: "דוגמה · שאלה", text: "שלחתי הצעה לפני יומיים ואין תשובה. לכתוב שוב או לחכות?" },
  { who: "דוגמה · תשובה מהקהילה", text: "[כתבי|כתוב|לכתוב], בקצרה, ועם משהו חדש שראית אצלם. לא \"רק בודקים\".", reply: true },
  { who: "דוגמה · עדכון", text: "עשיתי את זה הבוקר וקבענו שיחה למחר." },
];

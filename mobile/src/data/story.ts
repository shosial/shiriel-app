// Shiriel's three questions at the end of every guide (26.12.2026), and the message built from the answers. Pure text, so the tests can read it.
export const storyQuestions = [
  { q: "מה קרה ביום שהחלטת לפנות?", hint: "לעסק, אליי, או סתם להתחיל" },
  { q: "מה יש בשגרה שלך היום, שלא היה בה לפני?", hint: "גם דבר קטן נחשב" },
  { q: "חבר שואל עליי. מה התשובה שלך?", hint: "במילים שלך, כמו בהודעה" },
];

export const storyText = (guide: string, answers: string[], share: boolean) => [
  `היי שיריאל, סיימתי את המדריך ״${guide}״.`,
  ...storyQuestions.flatMap((x, i) => (answers[i]?.trim() ? [`${x.q}\n${answers[i].trim()}`] : [])),
  share ? "אפשר לפרסם את התשובות שלי, בלי השם שלי." : "התשובות רק בשבילך, לא לפרסום.",
].join("\n\n");

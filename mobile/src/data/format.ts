// Numbers with their Hebrew unit, in the right order and with a space that never breaks: "5 שעות", "שעתיים", "שעה אחת".
const NB = "\u00a0";

const count = (n: number, one: string, two: string, many: string) =>
  n === 1 ? one : n === 2 ? two : `${n.toLocaleString("he-IL")}${NB}${many}`;

export const hoursText = (n: number) => count(n, `שעה${NB}אחת`, "שעתיים", "שעות");
export const weeksText = (n: number) => count(n, `שבוע${NB}אחד`, "שבועיים", "שבועות");
export const daysText = (n: number) => count(n, `יום${NB}אחד`, "יומיים", "ימים");
export const streakText = (n: number) => `${daysText(n)}${NB}ברצף`;
export const lessonsText = (n: number) => count(n, `שיעור${NB}אחד`, `שני${NB}שיעורים`, "שיעורים");
export const clientsText = (n: number) => count(n, `לקוח${NB}אחד`, `שני${NB}לקוחות`, "לקוחות");
export const callsText = (n: number) => count(n, `שיחה${NB}אחת`, `שתי${NB}שיחות`, "שיחות");
export const questionsText = (n: number) => count(n, `שאלה${NB}אחת`, `שתי${NB}שאלות`, "שאלות");
export const meetingsText = (n: number) => count(n, `מפגש${NB}אחד`, `שני${NB}מפגשים`, "מפגשים");
export const stepsText = (n: number) => count(n, `צעד${NB}אחד`, `שני${NB}צעדים`, "צעדים");
export const minutesText = (n: number) => `${n}${NB}דק׳`;
export const perDayText = (minutes: number) => (minutes < 60 ? `${minutes}${NB}דקות` : hoursText(minutes / 60));
export const outOf = (n: number, all: number) => `${n}${NB}מתוך${NB}${all}`;
// a range or a clock time keeps its left-to-right order inside a Hebrew sentence: 09:00–20:00
export const ltr = (s: string) => `\u2066${s}\u2069`;

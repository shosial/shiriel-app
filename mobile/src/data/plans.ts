// Packages and prices (Shiriel's brief, 24.12.2026; docs/packages.md). There is no free package: before joining, only the short
// diagnosis and the free guides are free.
// - base: the app alone. ALL content is open: the full journey, every course, the library, the business tools and Si's agents.
// - advanced ("מלווה", the recommended one): base, plus the WhatsApp community, weekly lives and a human mentor.
// - personal ("VIP ליווי אישי"): 1:1 coaching with Shiriel, limited places, sold outside the app.
// Content (stages, courses, library) stays `plan: "base"`. Only the human/community FEATURES below are locked.
// The app only shows the lock; the real check must also run on the server (a later step): the server decides.
export type PlanId = "base" | "advanced" | "personal";

export type Plan = {
  id: PlanId; name: string; line: string;
  // shekels a month: the founders' price, for how many months, and the regular price that comes after it
  price: number; founders: number; foundersMonths: number; recommended?: boolean; note?: string;
  includes: string[]; without?: string[]; when: string;
};

export const plans: Plan[] = [
  {
    id: "base", name: "בסיס", line: "הדרך מאפס אל לקוח ראשון, צעד אחד ביום", price: 197, founders: 127, foundersMonths: 12,
    note: "לקוח אחד שמשלם 2,000 עד 3,000 ₪ בחודש מכסה שנה שלמה במחיר המייסדים. זה חשבון, לא הבטחה.",
    includes: [
      "כל המסלול: עשרה שלבים, ונכס לתיק העבודות מכל שלב",
      "כל הקורסים, גם קמפיינים ממומנים וגם סושיאל",
      "שיעורים בסרטון ובשמע, חידונים ותרגילי החלטה",
      "לידים, שיחות, תוכן וכלים לניהול לקוחות",
      "העוזר והסוכנים של Si, עם מכסה נדיבה שנפתחת מחדש כל יום",
    ],
    without: ["קהילה בוואטסאפ", "לייבים שבועיים", "מענה ממנטור אנושי"],
    when: "מתחילים כאן, ואפשר לשדרג בכל שלב",
  },
  {
    id: "advanced", name: "מלווה", line: "הכול בבסיס, ועוד אנשים לצידך", price: 497, founders: 327, foundersMonths: 12, recommended: true,
    includes: [
      "הכול מהבסיס",
      "הקהילה בוואטסאפ",
      "לייבים שבועיים עם שיריאל",
      "מענה ממנטור אנושי, באפליקציה עם התראה",
    ],
    when: "אפשר לעבור אליו בכל רגע, גם מהיום הראשון",
  },
  {
    id: "personal", name: "VIP ליווי אישי", line: "אחד על אחד עם שיריאל", price: 2997, founders: 1997, foundersMonths: 6,
    note: "מספר המקומות מוגבל. ההצטרפות מחוץ לאפליקציה, אחרי שיחת היכרות.",
    includes: [
      "הכול מחבילת מלווה",
      "מפגשים אישיים אחד על אחד עם שיריאל",
      "בונים יחד את העסק שלך, צעד אחרי צעד",
      "האפליקציה מלווה בין המפגשים",
    ],
    when: "אפשר להתחיל בו מההתחלה, או להצטרף בהמשך הדרך",
  },
];

// free, before joining: a taste. Paid: the daily work itself
export const free = [
  { title: "אבחון קצר", line: "ארבע שאלות, ובסוף: מאיפה מתחילים ומה הצעד הראשון" },
  { title: "המדריכים החינמיים", line: "כל מדריך פותר דבר אחד קטן" },
];
export const paid = "במנוי: בכל יום ברור מה עושים עכשיו בדרך אל לקוח ראשון, ורואים מה כבר נעשה. בחבילת מלווה יש גם אנשים לצידך: קהילה ומנטור.";
// ten places and no end date (Shiriel, 24.12.2026). The counting itself belongs to the server, when joining opens
export const foundersPlaces = 10;
export const foundersTerms = [
  { title: "למי", line: `ל-${foundersPlaces} המצטרפים הראשונים, בכל החבילות יחד` },
  { title: "מה קורה כשזה נגמר", line: "עוברים למחיר הרגיל שכתוב בכל חבילה" },
  { title: "בלי הפתעות", line: "חודש לפני שהמחיר עולה מגיעה תזכורת" },
  { title: "מע״מ", line: "המחירים בעמוד הם הסכום הסופי לתשלום. לא מתווסף מע״מ" },
];
export const foundersTotal = (p: Plan) => p.founders * p.foundersMonths;

// what the price covers and what one pays for elsewhere, the same in every package
export const covered = ["כל השיעורים, התרגילים והתבניות", "העוזר והסוכנים של Si, עד המכסה, בלי מנוי לכלי AI אחר", "כל מה שיתווסף למסלול בהמשך"];
export const notCovered = ["תקציב הפרסום של הלקוח. הוא משלם אותו ישר לפלטפורמה", "כלים שבוחרים להוסיף, למשל תוכנת עריכה בתשלום", "הוצאות של העסק שלך, כמו רואה חשבון"];
// real results and words of students, only with their permission. Empty = the section is not shown.
export const proofs: { text: string; who: string }[] = [];

// The parts that differ between packages. Content is never on this list.
export type Feature = "community" | "lives" | "mentor" | "oneOnOne";
export const features: Record<Feature, { title: string; line: string; plan: PlanId }> = {
  community: { title: "הקהילה בוואטסאפ", line: "שאלות, עדכונים ועזרה הדדית", plan: "advanced" },
  lives: { title: "לייבים שבועיים", line: "לייב עם שיריאל כל שבוע", plan: "advanced" },
  mentor: { title: "שאלה למנטור", line: "מנטור אמיתי עונה, ומקבלים התראה", plan: "advanced" },
  oneOnOne: { title: "מפגש אחד על אחד", line: "פגישה אישית עם שיריאל", plan: "personal" },
};

const rank: Record<PlanId, number> = { base: 0, advanced: 1, personal: 2 };

// the demo user's package
export const myPlan: PlanId = "base";

export const planName = (id: PlanId) => plans.find(p => p.id === id)?.name ?? "";

// can the user open something that needs this package?
export const opens = (need: PlanId = "base", mine: PlanId = myPlan) => rank[mine] >= rank[need];
export const has = (f: Feature, mine: PlanId = myPlan) => opens(features[f].plan, mine);

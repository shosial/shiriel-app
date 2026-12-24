// Packages (structure from Shiriel, 14.12.2026). NAMES AND PRICES ARE PLACEHOLDERS, not final.
// - base: the app alone. ALL content is open: the full journey, every course (paid campaigns and social
//   included), the library, the business tools and the AI assistant/agents. No human or community parts.
// - advanced: everything in base, plus the WhatsApp community, weekly lives and answers from a human mentor
//   (the mentor answers from the app, with a notification).
// - personal: 1:1 coaching with Shiriel. Can start on day one (learning in the app + one-on-one sessions),
//   or be added later along the way. Not only for people who already reached ₪10,000.
// Content (stages, courses, library) stays `plan: "base"`. Only the human/community FEATURES below are locked.
// The app only shows the lock; the real check must also run on the server (a later step): the server decides.
export type PlanId = "base" | "advanced" | "personal";

export type Plan = {
  id: PlanId; name: string; line: string;
  // the real monthly price in shekels and how one pays; undefined until Shiriel sets them, and never invented
  price?: number; billing?: string;
  includes: string[]; without?: string[]; when: string;
};

export const plans: Plan[] = [
  {
    id: "base", name: "בסיס", line: "האפליקציה, עם כל התוכן",
    includes: [
      "כל המסלול: עשרה שלבים, ונכס לתיק העבודות מכל שלב",
      "כל הקורסים, גם קמפיינים ממומנים וגם סושיאל",
      "שיעורים בסרטון ובשמע, חידונים ותרגילי החלטה",
      "לידים, שיחות, תוכן וכלים לניהול לקוחות",
      "העוזר והסוכנים של Si, מתוך החומרים של שיריאל",
    ],
    without: ["קהילה בוואטסאפ", "לייבים שבועיים", "מענה ממנטור אנושי"],
    when: "מתחילים כאן, ואפשר לשדרג בכל שלב",
  },
  {
    id: "advanced", name: "מתקדם", line: "הכול בבסיס, ועוד אנשים לצידך",
    includes: [
      "הכול מהבסיס",
      "הקהילה בוואטסאפ",
      "לייבים שבועיים עם שיריאל",
      "מענה ממנטור אנושי, באפליקציה עם התראה",
    ],
    when: "אפשר לעבור אליו בכל רגע, גם מהיום הראשון",
  },
  {
    id: "personal", name: "ליווי אישי", line: "מתחילים יחד, אחד על אחד",
    includes: [
      "הכול מהמתקדם",
      "מפגשים אישיים אחד על אחד עם שיריאל",
      "בונים יחד את הדרך שלך, מההתחלה ועד הסוף",
      "האפליקציה מלווה בין המפגשים",
    ],
    when: "אפשר להתחיל בו מההתחלה, או להצטרף בהמשך הדרך",
  },
];

// what the price covers and what one pays for elsewhere, the same in every package
export const covered = ["כל השיעורים, התרגילים והתבניות", "העוזר והסוכנים של Si, בלי לפתוח מנוי לשום כלי AI", "כל מה שיתווסף למסלול בהמשך"];
export const notCovered = ["תקציב הפרסום של הלקוח. הוא משלם אותו ישר לפלטפורמה", "כלים שבוחרים להוסיף, למשל תוכנת עריכה בתשלום", "הוצאות של העסק שלך, כמו רואה חשבון"];
// real results and words of students, only with their permission. Empty = the section is not shown.
export const proofs: { text: string; who: string }[] = [];

// The parts that differ between packages. Content is never on this list.
export type Feature = "community" | "lives" | "mentor" | "oneOnOne";
export const features: Record<Feature, { title: string; line: string; plan: PlanId }> = {
  community: { title: "הקהילה בוואטסאפ", line: "שאלות, הצלחות ועזרה הדדית", plan: "advanced" },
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

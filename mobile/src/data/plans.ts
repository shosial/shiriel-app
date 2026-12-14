// Packages (14.12.2026). Names, contents and prices are NOT final: Shiriel will explain the packages.
// What is final is the structure: every lesson, stage, course and tool says which package opens it (`plan`),
// and the app shows anything outside the user's package with a small lock and "what's in it".
// The real check must also run on the server (a later stage): the app only shows, the server decides.
export type PlanId = "base" | "plus" | "mentor";

export const plans: { id: PlanId; name: string; line: string; price: string; includes: string[] }[] = [
  {
    id: "base", name: "בסיס", line: "האפליקציה, המסע והקורסים",
    price: "המחיר יעודכן",
    includes: ["המסע המלא, מהיסודות ועד ₪10,000 בחודש", "כל השיעורים בסרטון, בשמע ובחידון", "לידים, שיחות, תוכן וכלים לניהול לקוחות", "העוזרת באפליקציה, מתוך החומרים של שיריאל"],
  },
  {
    id: "plus", name: "פלוס", line: "הכול בבסיס, ועוד קהילה ועוזרת בוואטסאפ",
    price: "המחיר יעודכן",
    includes: ["הקהילה ומפגשים קבוצתיים", "העוזרת האישית גם בוואטסאפ", "ניתוח שיחות מכירה ללא הגבלה", "קורס קמפיינים ממומנים"],
  },
  {
    id: "mentor", name: "ליווי אישי", line: "הכול בפלוס, ועוד ליווי של שיריאל",
    price: "המחיר יעודכן",
    includes: ["השלבים שאחרי ₪10,000: צוות קטן, מערכות ועסק שעובד בשבילך", "פגישות אישיות על האסטרטגיה ללקוחות", "מענה אישי מהמנטורים"],
  },
];

const rank: Record<PlanId, number> = { base: 0, plus: 1, mentor: 2 };

// the demo user's package
export const myPlan: PlanId = "base";

export const planName = (id: PlanId) => plans.find(p => p.id === id)?.name ?? "";

// can the user open something that needs this package?
export const opens = (need: PlanId = "base", mine: PlanId = myPlan) => rank[mine] >= rank[need];

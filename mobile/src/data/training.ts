// The training in ten stages, in the order Shiriel set (24.12.2026): from the head to the hands, along the student's way to a
// paying client, not by topic. Every lesson of the course sits in exactly one stage (test/training.test.js).
// core: the one path everyone walks. A lesson id, "t:" a task, "p:" a practice (data/practice.ts), "a:" an asset for the
// portfolio (data/portfolio.ts), "m:" the milestone that closes the stage. Every stage ends with at least one asset.
// more: the other lessons of the stage, open for whoever wants to go deeper.
// Stage titles and order are Shiriel's; the lines and the choice of core lessons are a proposal (docs/training.md).
export type TrainingStage = { id: string; title: string; promise: string; core: string[]; more: string[] };

export const training: TrainingStage[] = [
  { id: "j1", title: "זהות ומיינדסט", promise: "מי אתם מול בעל עסק, ומה עושים כשמפחיד",
    core: ["mindset-3", "mindset-1", "p:fear", "strategy-6", "a:identity", "m:יש לי כיוון"],
    more: ["mindset-2"] },
  { id: "j2", title: "הבנת עסק וכסף", promise: "איך עסק קטן מרוויח, ואיזה מספר צריך לזוז",
    core: ["finance-3", "finance-4", "p:money", "a:numbers", "m:מדברים בשפה של עסק"],
    more: ["claude-tools-1"] },
  { id: "j3", title: "אבחון והצעה", promise: "שיחה אחת, מסקנה אחת, הצעה אחת ברורה",
    core: ["strategy-8", "p:clinic", "p:talk", "strategy-2", "a:diagnosis", "m:האבחון הראשון"],
    more: ["strategy-7", "packages-1", "strategy-5", "claude-tools-2"] },
  { id: "j4", title: "קהל ומסר", promise: "למי מדברים, ומה גורם להם לעצור ולפנות",
    core: ["strategy-1", "copywriting-1", "p:message", "a:message", "m:המסר ברור"],
    more: ["content-writing-1", "copywriting-2", "strategy-3"] },
  { id: "j5", title: "תוכן וסושיאל", promise: "נוכחות שמביאה פניות, לא רק צפיות",
    core: ["organic-6", "basics-2", "organic-3", "strategy-4", "a:strategy", "m:העמוד באוויר"],
    more: ["organic-1", "organic-2", "organic-4", "organic-5", "content-writing-2", "content-writing-3", "content-writing-4", "basics-1", "basics-3", "ai-marketing-1", "claude-tools-4"] },
  { id: "j6", title: "צילום ועריכה", promise: "הידיים, אחרי שהראש יודע מה לצלם ולמה",
    core: ["filming-1", "editing-1", "acquisition-1", "a:works", "m:שלוש עבודות להראות"],
    more: ["filming-2", "editing-2", "editing-3", "ugc-1", "ugc-2", "claude-tools-3"] },
  { id: "j7", title: "קמפיינים ומספרים", promise: "לקרוא נתונים, ולהחליט מה עושים מחר",
    core: ["paid-1", "paid-8", "p:campaign", "a:campaign", "m:יודעים לקרוא קמפיין"],
    more: ["paid-2", "paid-3", "paid-4", "paid-5", "paid-6", "paid-7", "paid-9", "paid-10", "basics-4", "basics-5", "basics-6"] },
  { id: "j8", title: "מכירה ותמחור", promise: "פנייה, שיחה, מחיר, ולקוח ראשון שמשלם",
    core: ["acquisition-2", "t:לשלוח 5 הודעות ראשונות", "sales-1", "sales-psychology-3", "p:value", "a:script", "t:לקיים שיחת היכרות אחת", "sales-5", "a:offer", "p:refusal", "m:הלקוח הראשון"],
    more: ["sales-2", "sales-3", "sales-4", "sales-psychology-1", "sales-psychology-2", "client-psychology-1", "management-1", "packages-3", "management-3"] },
  { id: "j9", title: "ניהול לקוח ושימור", promise: "תוצאות, גבולות, חידוש, ולקוח שממליץ",
    core: ["client-work-1", "client-work-2", "a:results", "client-work-5", "p:renew", "a:recommendation", "m:3 לקוחות קבועים"],
    more: ["client-work-3", "client-psychology-2", "ai-marketing-6"] },
  { id: "j10", title: "בניית העסק שלך", promise: "חבילות, הכנסה קבועה, ומתי להביא עזרה",
    core: ["packages-2", "a:packages", "management-2", "management-4", "m:₪10,000 בחודש"],
    more: ["client-work-4", "setup-1", "setup-2", "setup-3", "finance-1", "finance-2", "ai-marketing-2", "ai-marketing-3", "ai-marketing-4", "ai-marketing-5"] },
];

// the first paying client closes stage 8
export const coreStages = 8;

export const isLesson = (entry: string) => entry[1] !== ":";
export const stageLessons = (s: TrainingStage) => [...s.core.filter(isLesson), ...s.more];
export const stageOf = (lessonId: string) => {
  const i = training.findIndex(s => stageLessons(s).includes(lessonId));
  return i < 0 ? undefined : { number: i + 1, ...training[i] };
};

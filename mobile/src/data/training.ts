// The training in ten stages, in the order Shiriel set (24.12.2026): from the head to the hands, along the student's way to a
// paying client, not by topic. Every lesson of the course sits in exactly one stage (test/training.test.js).
// core: the one path everyone walks. A lesson id, "t:" a task, "p:" a practice (data/practice.ts), "a:" an asset for the
// portfolio (data/portfolio.ts), "m:" the milestone that closes the stage. Every stage ends with at least one asset.
// own: what is done in the stage for the student's own business. It is their first client: what works there is the proof that
// the method works, the first piece in the portfolio, and what a business owner sees before the first message (Shiriel, 24.12.2026).
// more: the other lessons of the stage, open for whoever wants to go deeper.
// Stage titles and order are Shiriel's; the lines and the choice of core lessons are a proposal (docs/training.md).
import { isOpen } from "./held";

export type TrainingStage = { id: string; title: string; promise: string; own: string; core: string[]; more: string[] };

const stages: TrainingStage[] = [
  { id: "j1", title: "זהות ומיינדסט", promise: "מה התפקיד שלך מול בעל עסק, ומה עושים כשמפחיד",
    own: "[תמלאי|תמלא|ממלאים] על העסק שלך את שאלון האפיון שאחר כך נותנים ללקוח.",
    core: ["mindset-3", "mindset-1", "p:fear", "strategy-6", "a:business", "a:identity", "m:יש לי כיוון"],
    more: ["mindset-2", "ai-life-1", "ai-life-2", "ai-life-3"] },
  { id: "j2", title: "הבנת עסק וכסף", promise: "איך עסק קטן מרוויח, ואיזה מספר צריך לזוז",
    own: "[תחשבי|תחשב|מחשבים] כמה נשאר לך מלקוח אחד, וכמה לקוחות צריך בשביל היעד.",
    core: ["finance-3", "finance-4", "p:money", "a:numbers", "m:מדברים בשפה של עסק"],
    more: ["claude-tools-1", "ai-life-4"] },
  { id: "j3", title: "אבחון והצעה", promise: "קודם [תאבחני|תאבחן|מאבחנים] את העסק שלך, ואז יודעים לאבחן כל עסק",
    own: "[תמצאי|תמצא|מוצאים] מה תקוע אצלך, [כתבי|כתוב|כותבים] הצעה אחת ברורה, [ותרשמי|ותרשום|ורושמים] למי אפשר לפנות.",
    core: ["strategy-8", "strategy-2", "a:diagnosis", "p:clinic", "p:talk", "t:לרשום 10 עסקים שאפשר לפנות אליהם", "m:האבחון הראשון"],
    more: ["strategy-7", "packages-1", "strategy-5", "claude-tools-2"] },
  { id: "j4", title: "קהל ומסר", promise: "למי מדברים, ומה גורם להם לעצור ולפנות",
    own: "[כתבי|כתוב|כותבים] למי העסק שלך מדבר, ושלושה פתיחים שלך.",
    core: ["strategy-1", "copywriting-1", "p:message", "a:message", "m:המסר ברור"],
    more: ["content-writing-1", "copywriting-2", "strategy-3"] },
  { id: "j5", title: "תוכן וסושיאל", promise: "נוכחות שמביאה פניות, לא רק צפיות",
    own: "[פתחי|פתח|פותחים] עמוד לעסק שלך, [העלי|העלה|מעלים] שלושה תכנים, [ותפני|ותפנה|ופונים] לעסק אחד עם מה שכבר בנית.",
    core: ["strategy-9", "organic-6", "basics-2", "organic-3", "strategy-4", "t:להעלות 3 תכנים בעמוד של העסק שלך", "t:לפנות לעסק אחד מהרשימה, עם מה שכבר בנית", "a:strategy", "m:העמוד באוויר"],
    more: ["organic-1", "organic-2", "organic-4", "organic-5", "organic-8", "organic-7", "content-writing-2", "content-writing-3", "content-writing-4", "basics-1", "basics-3", "ai-marketing-1", "ai-talk-1", "ai-talk-2", "claude-tools-4", "ai-talk-3", "ai-talk-4", "ai-talk-5"] },
  { id: "j6", title: "צילום ועריכה", promise: "הידיים, אחרי שהראש יודע מה לצלם ולמה",
    own: "[צלמי|צלם|מצלמים], [תערכי|תערוך|עורכים] [והעלי|והעלה|ומעלים] רילס אחד על העסק שלך.",
    core: ["filming-1", "editing-1", "t:להעלות רילס אחד על העסק שלך", "acquisition-1", "a:works", "m:שלוש עבודות להראות"],
    more: ["filming-2", "editing-2", "editing-3", "ugc-1", "ugc-2", "claude-tools-3"] },
  { id: "j7", title: "קמפיינים ומספרים", promise: "[קראי|קרא|לקרוא] נתונים, [ותחליטי|ותחליט|ולהחליט] מה עושים מחר",
    own: "[בדקי|בדוק|בודקים] איזה תוכן שלך הביא פניות, ומה עושים איתו הלאה.",
    core: ["paid-1", "paid-8", "t:לבדוק כמה אנשים פנו אליך השבוע, ומאיזה תוכן", "p:campaign", "a:campaign", "m:יודעים לקרוא קמפיין"],
    more: ["paid-2", "paid-3", "paid-4", "paid-5", "paid-6", "paid-7", "paid-9", "paid-10", "strategy-10", "basics-4", "basics-5", "basics-6"] },
  { id: "j8", title: "מכירה ותמחור", promise: "פנייה, שיחה, מחיר, ומה עונים ל״יקר לי״",
    own: "[תפני|תפנה|פונים] ליותר עסקים, כשכבר יש לך עמוד, הצעה ועבודות להראות.",
    core: ["acquisition-2", "t:לשלוח 5 הודעות ראשונות", "sales-1", "sales-psychology-3", "p:value", "packages-5", "a:script", "t:לקיים שיחת היכרות אחת", "sales-5", "a:offer", "p:refusal", "m:הלקוח הראשון"],
    more: ["sales-2", "sales-3", "sales-4", "sales-psychology-1", "sales-psychology-2", "sales-psychology-4", "client-psychology-1", "client-psychology-3", "management-1", "packages-3", "packages-4", "management-3"] },
  { id: "j9", title: "ניהול לקוח ושימור", promise: "תוצאות, גבולות, חידוש, ולקוח שממליץ",
    own: "[העלי|העלה|מעלים] לעמוד שלך תוצאה והמלצה, אחרי שהלקוח אישר.",
    core: ["client-work-1", "client-work-2", "a:results", "client-work-5", "p:renew", "a:recommendation", "m:3 לקוחות קבועים"],
    more: ["client-work-3", "client-psychology-2", "ai-marketing-6", "ai-talk-6"] },
  { id: "j10", title: "בניית העסק שלך", promise: "חבילות, הכנסה קבועה, ומתי להביא עזרה",
    own: "[קבעי|קבע|קובעים] את החבילות והמחירים שלך, וכמה לקוחות צריך.",
    core: ["packages-2", "a:packages", "management-2", "management-4", "m:היעד החודשי שלך"],
    more: ["client-work-4", "setup-1", "setup-2", "setup-3", "setup-4", "setup-5", "setup-6", "finance-1", "finance-2", "finance-5", "finance-6", "finance-7", "ai-marketing-2", "ai-marketing-3", "ai-marketing-4", "ai-marketing-5", "systems-1", "systems-2", "systems-3", "systems-4", "systems-5"] },
];

// lessons that wait for their screenshots are not shown yet (data/held.ts)
export const training = stages.map(s => ({ ...s, more: s.more.filter(isOpen) }));

// the core path: stages 1 to 8, from who I am to the first client
export const coreStages = 8;

export const isLesson = (entry: string) => entry[1] !== ":";
export const stageLessons = (s: TrainingStage) => [...s.core.filter(isLesson), ...s.more];
export const stageOf = (lessonId: string) => {
  const i = training.findIndex(s => stageLessons(s).includes(lessonId));
  return i < 0 ? undefined : { number: i + 1, ...training[i] };
};

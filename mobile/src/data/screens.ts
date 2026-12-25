// One sentence about every screen (Shiriel, 24.12.2026): shown once, the first time the screen opens, and again whenever
// "עזרה" is tapped. stuck: what usually helps when someone gets stuck there. hint: false = the screen's own empty state
// already explains it, so nothing is shown twice.
import { createStore } from "./store";

export type ScreenInfo = { match: RegExp; name: string; what: string; stuck: string; lessonId?: string; hint?: false };

export const screens: ScreenInfo[] = [
  { match: /^\/$/, name: "בית", what: "כאן מחכה משימה אחת להיום, ומה שבא אחריה.", stuck: "אם המשימה גדולה מדי, עושים ממנה רק את חמש הדקות הראשונות.", hint: false },
  { match: /^\/path$/, name: "המסלול שלי", what: "מסלול ליבה אחד, מהאפיון ועד העבודה עם לקוחות: מה מאחוריך, ומה הבא.", stuck: "לא צריך לראות את כל הדרך. פותחים את התחנה שמסומנת ״כאן עכשיו״ ועושים את הצעד הראשון שלה." },
  { match: /^\/learn$/, name: "ללמוד", what: "כל השיעורים, לפי שלבי הדרך. מה שמסומן ״במסלול״ הוא מה שצריך קודם.", stuck: "קשה לבחור? השיעור הבא שלך תמיד מחכה למעלה." },
  { match: /^\/lesson\//, name: "שיעור", what: "אפשר לצפות או להאזין. כבר מוכר לך? עונים על החידון ומדלגים.", stuck: "קשה להתרכז? מפעילים בשמע תוך כדי הליכה, וממשיכים מאותו מקום." },
  { match: /^\/practice$/, name: "תרגילי החלטה", what: "כאן מתאמנים להחליט על עסקים, לפני שעושים את זה מול לקוח.", stuck: "אין כאן ציון. בוחרים תשובה, קוראים למה, ומנסים שוב." },
  { match: /^\/(drill|simulation)/, name: "תרגיל", what: "בוחרים מה לעשות, ומיד רואים למה זה נכון או לא.", stuck: "שואלים קודם: איפה זה נתקע? התשובה בדרך כלל במספרים למעלה.", lessonId: "strategy-8", hint: false },
  { match: /^\/portfolio$/, name: "תיק העבודות", what: "כאן נאספים הדברים שמראים לבעל עסק. כל שלב במסלול מוסיף אחד.", stuck: "מתחילים מ״המשפט שלי״. שלוש דקות, וכבר יש משהו בתיק." },
  { match: /^\/asset\//, name: "נכס לתיק", what: "ממלאים שורה שורה, ואפשר לעצור באמצע. בסוף שולחים כהודעה.", stuck: "כותבים גרסה לא מושלמת, על עסק שמכירים, ומתקנים אחר כך." },
  { match: /^\/ask$/, name: "לשאול", what: "כאן שואלים כל שאלה, גם כזאת שמרגישה בסיסית. לכל חודש יש מכסת שאלות, והיא תמיד מוצגת.", stuck: "כותבים במילים שלך מה קרה ומה ניסית.", hint: false },
  { match: /^\/tool\//, name: "סוכן", what: "ממלאים כמה פרטים, והסוכן מכין מהם טיוטה.", stuck: "גם פרטים חלקיים מספיקים כדי להתחיל." },
  { match: /^\/strategy$/, name: "לבנות אסטרטגיה", what: "עונים על שמונה שאלות על העסק שלך, בוחרים כיוון, ומקבלים עמוד אחד לעבוד לפיו.", stuck: "לא יודעים לענות? ממשיכים הלאה. גם ״עוד לא ידוע״ הוא תשובה, והיא אומרת מה לבדוק.", lessonId: "strategy-7", hint: false },
  { match: /^\/business$/, name: "הלקוחות שלי", what: "כל מי שפנית אליו, מי שכבר לקוח, והכלים לעבוד איתם.", stuck: "מתחילים מעסק אחד שמוכר לך.", lessonId: "acquisition-2", hint: false },
  { match: /^\/leads$/, name: "לידים", what: "כאן עוקבים אחרי עסקים שפנית אליהם.", stuck: "הכי קל להתחיל מעסק שקנית בו השבוע.", lessonId: "acquisition-2", hint: false },
  { match: /^\/lead\//, name: "כרטיס עסק", what: "כאן שולחים הודעה בוואטסאפ, ומסמנים איפה זה עומד.", stuck: "לא ענו? אחרי כמה ימים שולחים מעקב אחד, קצר, עם משהו חדש.", lessonId: "acquisition-2" },
  { match: /^\/clients$/, name: "ניהול לקוחות", what: "כל הלקוחות יחד: מה מחכה לך, ומה מחכה להם.", stuck: "מתחילים ממה שמחכה לך, ורק אחר כך מזכירים ללקוח.", lessonId: "client-work-4", hint: false },
  { match: /^\/money$/, name: "הכסף שלי", what: "כאן רושמים כל תשלום, ורואים כמה נשאר עד היעד.", stuck: "רושמים גם תשלום קטן. המספר הראשון הוא הכי חשוב.", lessonId: "finance-1", hint: false },
  { match: /^\/finance$/, name: "מנהל פיננסי", what: "כאן רושמים מה נכנס ומה יצא, ורואים כמה באמת נשאר לך ומה הצעד הבא.", stuck: "לא צריך למלא הכול. מתחילים מהכנסה אחת, והשאר מתווסף עם הזמן.", lessonId: "finance-7", hint: false },
  { match: /^\/finance-settings$/, name: "הגדרות הכסף", what: "כאן כותבים פעם אחת את מה שהחישוב צריך לדעת עליך.", stuck: "לא יודעים מספר? משאירים ריק. סוג העסק הוא הדבר היחיד שחייבים.", lessonId: "finance-7", hint: false },
  { match: /^\/business-file$/, name: "המנהל הפיננסי, כקובץ", what: "כאן מורידים קובץ אחד שמסדר את כל הכסף: העסק, הבית, ומה נשאר לך.", stuck: "פותחים קודם את הדוגמה המלאה. אחרי שרואים אותה, הקובץ הריק ברור יותר.", lessonId: "finance-7", hint: false },
  { match: /^\/calendar$/, name: "יומן", what: "כאן קובעים שיחות, ומעבירים אותן ליומן של גוגל בלחיצה.", stuck: "קובעים שיחה אחת קצרה, רבע שעה, ביום ובשעה ברורים.", hint: false },
  { match: /^\/calls$/, name: "שיחות מכירה", what: "מעלים הקלטה של שיחה, ומקבלים מה עבד ומה לחדד.", stuck: "עוד אין שיחה? הסימולציה היא חזרה טובה.", lessonId: "sales-1" },
  { match: /^\/content$/, name: "התוכן שלי", what: "כל פוסט עובר כאן מרעיון ועד שהוא באוויר.", stuck: "מתחילים מהמסר, לא מהצילום: למי זה, ומה כואב לו.", lessonId: "strategy-4" },
  { match: /^\/studio/, name: "סטודיו תוכן", what: "מדברים כמה דקות, ומקבלים מזה טיוטות לתוכן.", stuck: "מספרים על לקוח אחד ועל מה שהוא שאל. זה מספיק." },
  { match: /^\/templates$/, name: "תבניות הודעות", what: "הודעות מוכנות לרגעים שחוזרים עם לקוחות. משנים שם, ושולחים.", stuck: "בוחרים לפי הרגע: פתיחה, אישור, מעקב או המלצה." },
  { match: /^\/bots$/, name: "הבוט שלי", what: "כאן יש שלוש שיחות מוכנות למאניצ׳אט. ממלאים פרטים, ומעתיקים.", stuck: "מתחילים מ״מדריך״. מפעילים בוט אחד, רואים שהוא עובד, ורק אז מוסיפים עוד.", lessonId: "organic-7", hint: false },
  { match: /^\/systems/, name: "המערכות שלי", what: "כאן יש תבניות, מבחירת משימה ועד מסירה ללקוח. ממלאים, ומעתיקים.", stuck: "הולכים לפי הסדר מימין, ולא בונים הכול ביחד. משימה אחת מספיקה.", lessonId: "systems-1", hint: false },
  { match: /^\/prompts?(\/|$)/, name: "הנחיות מוכנות", what: "כאן יש הנחיות ל-AI, לעבודה ולחיים. ממלאים פרטים, ומעתיקים.", stuck: "מתחילים מ״לדייק תשובה בשלושה סבבים״. היא עוזרת בכל השאר.", lessonId: "ai-talk-1", hint: false },
  { match: /^\/finder$/, name: "מאתר עסקים", what: "כאן לומדים למצוא עסקים שכדאי לפנות אליהם, לפי מידע ציבורי.", stuck: "מתחילים מעסק אחד שמוכר לך, ובודקים אותו לפי הסימנים.", hint: false },
  { match: /^\/week$/, name: "נושא השבוע", what: "כאן בוחרים נושא אחד לשבוע, בודקים, מנסים ומצלמים. ממלאים יום אחרי יום.", stuck: "רושמים נושא אחד שראית השבוע. מספיק משפט.", lessonId: "organic-8", hint: false },
  { match: /^\/contracts$/, name: "חוזים והצעות", what: "כאן מכינים הצעה או הסכם, ושולחים לחתימה מהטלפון.", stuck: "אין עדיין הצעה? מתחילים מהנכס ״הצעה כתובה״ בתיק העבודות.", lessonId: "sales-4" },
  { match: /^\/invoices$/, name: "חשבוניות", what: "כאן רואים מה נשלח ומה שולם.", stuck: "לא ברור איזה מסמך צריך להוציא? שואלים רואה חשבון פעם אחת.", lessonId: "setup-3" },
  { match: /^\/booking$/, name: "קישור לפגישות", what: "שולחים קישור אחד, והלקוח בוחר שעה שנוחה לשניכם.", stuck: "פותחים רק שעות שבאמת פנויות לך." },
  { match: /^\/together$/, name: "קהילה ולייבים", what: "כאן רואים מי עוד בדרך, ומתי נפגשים בלייב.", stuck: "גם לקרוא שאלה של מישהו אחר עוזר." },
  { match: /^\/milestones$/, name: "ציוני דרך", what: "כאן נרשם כל מה שכבר הצלחת, גם הדברים הקטנים.", stuck: "בשבוע קשה חוזרים לכאן, ורואים מה כבר קרה." },
  { match: /^\/plans$/, name: "החבילות", what: "כל השיעורים פתוחים בכל חבילה. ההבדל הוא האנשים שלצידך. ליד כל מחיר מייסדים כתוב גם המחיר שאחריו.", stuck: "קשה לבחור? אפשר להתחיל מהבסיס ולעבור בכל רגע." },
];
export const screenInfo = (path: string) => screens.find(s => s.match.test(path));

const seen = createStore<{ names: string[] }>("seen", { names: [] });
export const useSeen = (name?: string) => { const { names } = seen.useStore(); return !name || names.includes(name); };
export const markSeen = (name: string) => { if (!seen.get().names.includes(name)) seen.set({ names: [...seen.get().names, name] }); };
export const resetSeen = seen.reset;

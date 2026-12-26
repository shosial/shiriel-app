// Sample data for the content studio and "my style" (demo only, made-up text).
// The real app will build these from the user's talks and the style profile kept on the server.

export type TalkMode = "voice" | "video" | "text";
export type PieceKind = "ריל" | "קרוסלה" | "סטורי" | "פוסט";

// Ready-made talk flows: each one is a few questions that pull a story out of the user.
export const flows = [
  { id: "story", title: "סיפור של לקוח", sub: "לפני ואחרי, במילים של הלקוח", sf: "person.2", md: "group", minutes: 5 },
  { id: "mistake", title: "טעות שכולם עושים", sub: "מה רואים בשטח ואיך מתקנים", sf: "exclamationmark.bubble", md: "feedback", minutes: 4 },
  { id: "behind", title: "מאחורי הקלעים", sub: "יום עבודה, תהליך, כלים", sf: "camera", md: "photo_camera", minutes: 5 },
  { id: "question", title: "שאלה שלקוחות שואלים", sub: "תשובה אחת ברורה", sf: "questionmark.circle", md: "help", minutes: 3 },
  { id: "why", title: "למה התחלתי", sub: "הסיפור האישי שמחבר אנשים", sf: "heart", md: "favorite", minutes: 6 },
] as const;

// The "wheel": a random topic when there is no idea.
export const wheelTopics = [
  "הלקוח הכי מצחיק שהיה לך",
  "דבר אחד שהיית אומר לעצמך ביום הראשון",
  "כלי AI שחוסך לך שעה ביום",
  "מה באמת קורה ביום צילומים",
  "מיתוס על אינסטגרם שמעצבן אותך",
  "המחיר הראשון שלקחת, ומה למדת ממנו",
];

// One talk: the questions the studio asked, and what the user answered (as the transcript shows it).
export const talk = {
  id: "t1",
  flow: "סיפור של לקוח",
  date: "8.12",
  duration: "5:42",
  turns: [
    { q: "על איזה לקוח בא לך לספר היום?", a: "על יואב, יש לו חנות אופניים בחיפה. כשהוא הגיע אליי היו לו 300 עוקבים והוא העלה רק תמונות של מוצרים." },
    { q: "מה הכי הפריע לו כשהגיע?", a: "שהוא משקיע שעות ואף אחד לא נכנס לחנות בגלל זה. הוא אמר לי 'אני לא איש של מצלמה'." },
    { q: "ומה [עשית|עשיתם] אחרת?", a: "במקום מוצרים צילמנו אותו רוכב בכרמל בבוקר. בלי לדבר בכלל בהתחלה, רק רכיבה וכתוביות. אחרי שבועיים הוא כבר דיבר למצלמה בעצמו." },
    { q: "מה השתנה אחרי חודש?", a: "סרטון אחד הגיע ל-19 אלף צפיות, ובאותו שבוע נכנסו לחנות שישה אנשים שאמרו שראו אותו באינסטגרם." },
    { q: "אם מישהו שרואה את זה מרגיש כמו יואב, מה [היית אומרת|היית אומר|שווה לומר] לו?", a: "שלא צריך להיות טוב מול מצלמה. צריך להראות את מה שאתה אוהב, והשאר מגיע." },
  ],
};

export type Piece = {
  id: string;
  kind: PieceKind;
  title: string;
  hook: string;
  lines: string[];       // reel: script lines; carousel: slide texts; post/story: paragraphs
  caption: string;
  match: number;         // how close it is to "my style", 0-100
  shotTips?: string[];   // filming prompts for reels and stories
  plain?: string;        // the same hook before the style pass (what a generic tool would write)
  changes?: { what: string; why: string }[];
};

export const pieces: Piece[] = [
  {
    id: "r1", kind: "ריל", title: "מ-300 עוקבים ל-19 אלף צפיות", match: 92,
    hook: "הוא אמר לי 'אני לא איש של מצלמה'. חודש אחרי, 19 אלף צפיות.",
    lines: [
      "יואב מחנות אופניים בחיפה הגיע עם 300 עוקבים ותמונות של מוצרים.",
      "במקום מוצרים, צילמנו אותו רוכב בכרמל בבוקר. בלי מילה. רק רכיבה וכתוביות.",
      "אחרי שבועיים הוא כבר דיבר למצלמה בעצמו.",
      "סרטון אחד, 19 אלף צפיות, ושישה אנשים נכנסו לחנות באותו שבוע.",
      "לא צריך להיות טוב מול מצלמה. צריך להראות את מה שאוהבים.",
    ],
    caption: "לא צריך להיות 'איש של מצלמה' כדי שהתוכן יעבוד 🚲\nצריך להראות את מה שאוהבים, והשאר מגיע.\nמכירים עסק שמחכה לסיפור כזה? שלחו לו את זה.",
    shotTips: ["פנים למצלמה, אור מהחלון", "משפט ההוק בלי הקדמה", "שוט של רכיבה (מהגלריה) על המשפט השני", "לסיים במבט למצלמה"],
    plain: "האם גם אתם מתקשים להצטלם? היום אספר לכם על לקוח מדהים שהצליח לשנות את העסק שלו בעזרת תוכן איכותי ומקצועי!",
    changes: [
      { what: "פותחים מציטוט של הלקוח", why: "ככה נפתחים רוב הסרטונים שלך: משפט אמיתי, לא שאלה כללית." },
      { what: "מספר במשפט הראשון (19 אלף)", why: "מספר מפתיע בהתחלה מופיע אצלך ב-7 מתוך 12 הפוסטים." },
      { what: "\"מדהים\", \"איכותי ומקצועי\" ירדו", why: "מילים כלליות שאין אצלך בכלל. במקומן: מה קרה בפועל." },
      { what: "בלי סימן קריאה", why: "הטון שלך רגוע ובגובה העיניים (חם 4 מתוך 5, ישיר 4 מתוך 5)." },
    ],
  },
  {
    id: "k1", kind: "קרוסלה", title: "3 דברים שלמדתי מיואב", match: 88,
    hook: "3 דברים שלמדתי מלקוח שלא רצה להצטלם",
    lines: [
      "3 דברים שלמדתי מלקוח שלא רצה להצטלם",
      "1. לא מתחילים מדיבור. מתחילים ממה שהוא אוהב לעשות.",
      "2. כתוביות עושות את העבודה כשעוד אין ביטחון.",
      "3. סרטון אחד טוב שווה יותר מ-30 תמונות מוצר.",
      "התוצאה: 19 אלף צפיות ושישה לקוחות חדשים בשבוע.",
      "שמרו את זה לפעם הבאה שמישהו אומר לכם 'אני לא של מצלמה'.",
    ],
    caption: "החלקה אחת לכל שיעור. איזה מהם הכי הפתיע אתכם?",
  },
  {
    id: "s1", kind: "סטורי", title: "סקר: מצלמה או לא?", match: 95,
    hook: "מה הכי מפחיד אתכם בלהצטלם?",
    lines: ["מה הכי מפחיד אתכם בלהצטלם?", "סקר: איך אני נראה / מה אגיד / מה יחשבו", "מחר אני מספרת על לקוח שהתגבר על זה בשבועיים"],
    caption: "",
    shotTips: ["טקסט על רקע של אופניים", "סטיקר סקר עם 3 תשובות"],
  },
  {
    id: "f1", kind: "פוסט", title: "סיפור לקוח: חנות אופניים", match: 81,
    hook: "שישה אנשים נכנסו לחנות ואמרו 'ראינו אותך באינסטגרם'.",
    lines: [
      "שישה אנשים נכנסו לחנות ואמרו 'ראינו אותך באינסטגרם'.",
      "יואב לא אוהב מצלמות. אז לא התחלנו ממנו, התחלנו מהאופניים.",
      "רכיבת בוקר בכרמל, כתוביות, ובלי לחץ להגיד משהו חכם.",
      "אחרי חודש הוא כבר מדבר למצלמה כאילו נולד לזה.",
    ],
    caption: "רוצים שאסתכל על העמוד שלכם? שלחו הודעה.",
  },
];

// The style profile: what the studio learned about how the user writes and talks.
export type Scale = { id: string; from: string; to: string; value: number }; // value 1-5
export type StyleProfile = {
  id: string;
  name: string;
  sub: string;
  learnedFrom: string;
  match: number;
  scales: Scale[];
  myWords: string[];
  neverWords: string[];
  openers: string[];
  closers: string[];
  emoji: string;
  look: { font: string; captions: string; colors: string[]; pace: string };
};

export const styles: StyleProfile[] = [
  {
    id: "me", name: "העסק שלי", sub: "הקול שלך בתוכן של העמוד שלך",
    learnedFrom: "12 פוסטים, 3 שיחות בסטודיו ו-9 תיקונים שעשית", match: 92,
    scales: [
      { id: "warm", from: "מקצועי", to: "חם וחברי", value: 4 },
      { id: "length", from: "קצר וחד", to: "מפורט", value: 2 },
      { id: "humor", from: "רציני", to: "עם הומור", value: 3 },
      { id: "slang", from: "שפה נקייה", to: "סלנג", value: 3 },
      { id: "direct", from: "רך ומזמין", to: "ישיר", value: 4 },
    ],
    myWords: ["בגובה העיניים", "בלי לחץ", "באמת", "השאר מגיע", "נו"],
    neverWords: ["לקוחות יקרים", "פתרון מקיף", "אל תחמיצו", "הכי טוב בשוק", "מהפכני"],
    openers: ["סיפור קצר בגוף ראשון", "מספר מפתיע במשפט הראשון", "ציטוט של לקוח"],
    closers: ["שאלה לתגובות", "\"שלחו למי שצריך את זה\"", "הזמנה להודעה פרטית, בלי לחץ"],
    emoji: "מעט, אחד לפוסט, בסוף משפט",
    look: { font: "Heebo מודגש", captions: "לבן עם קו שחור, במרכז התחתון, מילה אחרי מילה", colors: ["#211c17", "#f5f1eb", "#b9532e"], pace: "חיתוך כל 2-3 שניות" },
  },
  {
    id: "yoav", name: "יואב · חנות אופניים", sub: "לקוח: הסגנון של העמוד שלו",
    learnedFrom: "8 פוסטים מהעמוד שלו ושיחת ההיכרות", match: 86,
    scales: [
      { id: "warm", from: "מקצועי", to: "חם וחברי", value: 5 },
      { id: "length", from: "קצר וחד", to: "מפורט", value: 1 },
      { id: "humor", from: "רציני", to: "עם הומור", value: 4 },
      { id: "slang", from: "שפה נקייה", to: "סלנג", value: 4 },
      { id: "direct", from: "רך ומזמין", to: "ישיר", value: 3 },
    ],
    myWords: ["אחי", "יוצאים לרכוב", "הכרמל", "שבת בבוקר"],
    neverWords: ["מבצע מטורף", "רק היום"],
    openers: ["שוט של רכיבה בלי מילים", "שאלה על מסלול"],
    closers: ["\"נתראה בשביל\"", "כתובת החנות"],
    emoji: "🚲 בכל פוסט",
    look: { font: "Heebo שחור", captions: "צהוב, למעלה", colors: ["#1d1d1d", "#f2c230"], pace: "חיתוך מהיר עם מוזיקה" },
  },
];

// Rewriting a text "in my style": the result and why each change was made.
export const styleRewrite = {
  before: "לקוחות יקרים! אל תחמיצו את ההזדמנות לקבל פתרון מקיף לניהול הרשתות החברתיות של העסק שלכם. אנחנו הכי טובים בשוק. צרו קשר עוד היום!",
  after: "רוב העסקים שמגיעים אליי מעלים תוכן כל יום, ואף אחד לא נכנס בגלל זה.\nזה לא אתם. זה שמראים מוצרים במקום אנשים.\nרוצים שאסתכל על העמוד שלכם? שלחו הודעה, בלי לחץ.",
  changes: [
    { what: "\"לקוחות יקרים\" ירד", why: "בסגנון שלך פותחים מסיפור או ממספר, לא מפנייה רשמית." },
    { what: "\"פתרון מקיף\" ו\"הכי טובים בשוק\" ירדו", why: "אלה מילים ברשימת 'לא אומרים' שלך. במקומן: מה רואים בשטח." },
    { what: "משפטים קצרים, שלוש שורות", why: "הסגנון שלך קצר וחד (2 מתוך 5)." },
    { what: "\"בלי לחץ\" בסוף", why: "ככה נסגרים רוב הפוסטים שלך: הזמנה רכה להודעה." },
  ],
};

// Quick asks in the editor chat.
export const quickAsks = ["קצר יותר", "הוק חזק יותר", "יותר בסגנון שלי", "פחות רשמי", "להוסיף שאלה בסוף", "גרסה לטיקטוק"];

// ---- video editing (the reel from a talk with face, cut by the studio) ----
export const videoVersions = [
  { id: "v1", label: "מלאה", length: "0:32", note: "כל הסיפור, עם B-roll של רכיבה" },
  { id: "v2", label: "קצרה", length: "0:18", note: "הוק, תוצאה וסיום" },
  { id: "v3", label: "ויראלית", length: "0:12", note: "מתחילה מהמספר, חיתוכים מהירים" },
];

// The transcript word by word: tap a word to cut it from the video. "filler" words are cut already.
export const transcript: { w: string; filler?: boolean; t: string }[] = [
  { w: "הוא", t: "0:00" }, { w: "אמר", t: "0:00" }, { w: "לי", t: "0:01" }, { w: "'אני", t: "0:01" }, { w: "לא", t: "0:01" }, { w: "איש", t: "0:02" }, { w: "של", t: "0:02" }, { w: "מצלמה'.", t: "0:02" },
  { w: "אממ", filler: true, t: "0:03" }, { w: "חודש", t: "0:03" }, { w: "אחרי,", t: "0:04" }, { w: "כאילו,", filler: true, t: "0:04" }, { w: "19", t: "0:05" }, { w: "אלף", t: "0:05" }, { w: "צפיות.", t: "0:06" },
  { w: "יואב", t: "0:07" }, { w: "מחנות", t: "0:07" }, { w: "אופניים", t: "0:08" }, { w: "בחיפה", t: "0:08" }, { w: "הגיע", t: "0:09" }, { w: "עם", t: "0:09" }, { w: "300", t: "0:09" }, { w: "עוקבים.", t: "0:10" },
  { w: "בעצם", filler: true, t: "0:11" }, { w: "במקום", t: "0:11" }, { w: "מוצרים,", t: "0:12" }, { w: "צילמנו", t: "0:12" }, { w: "אותו", t: "0:13" }, { w: "רוכב", t: "0:13" }, { w: "בכרמל.", t: "0:14" },
];

// B-roll: for each sentence, a suggested background clip (from the user's gallery first, then free stock).
export const broll = [
  { at: "0:07", line: "יואב מחנות אופניים בחיפה", clip: "החנות מבחוץ", from: "מהגלריה שלך", tone: "#6b5444" },
  { at: "0:11", line: "צילמנו אותו רוכב בכרמל", clip: "רכיבה בשביל, בוקר", from: "מהגלריה שלך", tone: "#4c6a55" },
  { at: "0:19", line: "19 אלף צפיות", clip: "מסך טלפון עם צפיות", from: "מאגר חינמי", tone: "#2f2721" },
  { at: "0:24", line: "שישה אנשים נכנסו לחנות", clip: "דלת החנות נפתחת", from: "צריך לצלם", tone: "#a5694f" },
];

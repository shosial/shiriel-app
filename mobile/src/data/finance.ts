// "מנהל פיננסי" inside the app (Shiriel, 24.12.2026): the calculations only, no screen and no storage.
// The same rules as the spreadsheet (scripts/business-dashboard.py); test/finance.test.js holds the two together.
// January: update `tax` here, in the spreadsheet and in the lessons' `facts`.
export const tax = {
  year: 2026,
  brackets: [[0, 0.1], [84120, 0.14], [120720, 0.2], [228000, 0.31], [301200, 0.35], [560280, 0.47]] as [number, number][],
  point: 2904, points: 2.25,
  // national insurance and health: the low part and the high part, by monthly income
  niLow: 0.0447, healthLow: 0.0323, niHigh: 0.1283, healthHigh: 0.0517, low: 7703, top: 51910, least: 3442, niDeducted: 0.52,
  // waiting for verification (an official source and an accountant): the pension and study fund numbers
  pension1: 0.0445, pension2: 0.1255, pensionTo1: 82614, pensionTo2: 165228, studyDeducted: 0.045, studyFree: 20566,
  vat: 0.18, freeCeiling: 122833,
};
// said on every screen that shows these numbers, until an accountant approves them
export const unverified = "מספרי הפנסיה וקרן ההשתלמות עוד מחכים לאימות מול מקור רשמי ורואה חשבון. גם המס הוא הערכה, לפי מספרי 2026. לפני שמשלמים או מפקידים, [בדקי|בדוק|בודקים] עם רואה חשבון.";

export type Kind = "free" | "reg" | "none";
export const kindLabel: Record<Kind, string> = { free: "עוסק פטור", reg: "עוסק מורשה", none: "עוד אין תיק" };
export const outKinds = ["תוכנות ומנויים", "פרילנסרים", "פרסום", "ציוד", "נסיעות", "טלפון ואינטרנט", "רואה חשבון", "לימודים", "אחר"];
export const homeOutKinds = ["שכר דירה", "אוכל וסופר", "חשבונות", "תחבורה", "בריאות", "בילויים", "לימודים", "אחר"];
export const homeInKinds = ["משכורת מעבודה", "עזרה מהמשפחה", "קצבה או מלגה", "הכנסה אחרת"];

export type Settings = {
  kind?: Kind;
  opened?: string;      // "2026-10", or "before" this year; missing = the first month with something written in it
  salary?: number;      // gross monthly salary from another job
  points?: number; taxShare?: number; pensionShare?: number; studyShare?: number;
  pay?: number;         // own monthly salary from the business
  perHour?: number;     // what should be left for an hour of work
  cushion?: number;
  yearIncome?: number; yearCosts?: number;  // "what if": instead of the pace
};
export type Income = { id: string; what: string; sum: number; date: string };       // paid; `what` is who paid
export type Owed = { id: string; what: string; sum: number; date: string };         // date: when it should arrive
export type Cost = { id: string; kind: string; what: string; sum: number; date: string; client?: string; vat?: number };
export type HomeEntry = { id: string; way: "out" | "in"; kind: string; sum: number; date: string };
export type Hours = { id: string; client: string; hours: number; date: string };    // client "": work on the business itself
export type Pack = { id: string; name: string; price: number; hours: number; cost: number };
export type Campaign = { id: string; name: string; own: boolean; running: boolean; spent: number; leads: number; closed: number; income: number; service: number };
export type Kept = { vat?: number; ni?: number; tax?: number; pension?: number; study?: number };
export type Books = { settings: Settings; income: Income[]; owed: Owed[]; costs: Cost[]; home: HomeEntry[]; hours: Hours[]; packs: Pack[]; campaigns: Campaign[]; kept: Record<string, Kept> };

const total = <T,>(list: T[], f: (x: T) => number) => list.reduce((s, x) => s + f(x), 0);
export const incomeTax = (x: number) => total(tax.brackets, ([from, rate]) => {
  const next = tax.brackets.find(b => b[0] > from)?.[0] ?? Infinity;
  return Math.max(0, Math.min(x, next) - from) * rate;
});

export type Year = { income: number; costs: number; ni: number; tax: number; pension: number; study: number; aside: number; net: number };
export function yearly(income: number, costs: number, months: number, s: Settings, salary = s.salary ?? 0): Year {
  const profit = Math.max(0, income - costs);
  const month = profit / months;
  const base = !profit ? 0 : salary ? month : Math.max(tax.least, month);
  const low = Math.min(base, Math.max(0, tax.low - salary));
  const high = Math.min(base - low, Math.max(0, tax.top - Math.max(salary, tax.low)));
  const insurance = (low * tax.niLow + high * tax.niHigh) * months;
  const ni = insurance + (low * tax.healthLow + high * tax.healthHigh) * months;
  const credit = (s.points ?? tax.points) * tax.point;
  const due = (x: number) => Math.max(0, incomeTax(x) - credit);
  const t = s.taxShare ? Math.max(0, s.taxShare * income - ni) : due(salary * 12 + Math.max(0, profit - tax.niDeducted * insurance)) - due(salary * 12);
  const pension = s.pensionShare ? s.pensionShare * profit
    : tax.pension1 * Math.min(profit, tax.pensionTo1) + tax.pension2 * Math.max(0, Math.min(profit, tax.pensionTo2) - tax.pensionTo1);
  const study = (s.studyShare ?? 0) * profit;
  const aside = ni + t + pension + study;
  return { income, costs, ni, tax: t, pension, study, aside, net: income - costs - aside };
}

// the lowest monthly income that leaves `need` after everything; undefined when it is over the last level
export const levels = 80;
export function mustBring(need: number, costs: number, s: Settings, salary: number): number | undefined {
  for (let i = 1; i <= levels; i++) if (yearly(i * 500 * 12, costs * 12, 12, s, salary).net / 12 >= need) return i * 500;
  return undefined;
}

export type Month = {
  key: string; income: number; costs: number; aside: number; left: number; pay: number; inBusiness: number;
  hours: number; perHour?: number; vat: number; homeOut: number; homeIn: number; afterAll: number;
};
export type Client = { name: string; paid: number; costs: number; hours: number; perHour?: number; state: "fine" | "check" | "noHours" | "noGoal" };
export type Next = { id: "kind" | "first" | "file" | "ceiling" | "late" | "client" | "campaign" | "fine"; title: string; line: string };
export type Check = { id: string; title: string; value?: number; share?: boolean; ok?: boolean; answer: string; todo: string };

export const money = (n: number) => `${n < 0 ? "-" : ""}₪${Math.round(Math.abs(n)).toLocaleString("en-US")}`;
export const campaignLeft = (k: Campaign) => k.income - k.service - k.spent;

// everything the screens show for one month ("2026-12"). today: "2026-12-24"
export function overview(b: Books, monthKey: string, today: string) {
  const s = b.settings;
  const [year, monthNo] = [monthKey.slice(0, 4), Number(monthKey.slice(5))];
  const reg = s.kind === "reg";
  const goal = s.perHour ?? 0;
  const upTo = (x: { date: string }) => x.date.startsWith(year) && x.date.slice(0, 7) <= monthKey;

  // the months of the year, before the share to set aside is known
  const raw = Array.from({ length: 12 }, (_, i) => {
    const key = `${year}-${String(i + 1).padStart(2, "0")}`;
    const here = (x: { date: string }) => x.date.startsWith(key);
    return {
      key, income: total(b.income.filter(here), x => x.sum), costs: total(b.costs.filter(here), x => x.sum), hours: total(b.hours.filter(here), x => x.hours),
      vat: reg ? total(b.income.filter(here), x => x.sum) * tax.vat - total(b.costs.filter(here), x => x.vat ?? 0) : 0,
      homeOut: total(b.home.filter(x => here(x) && x.way === "out"), x => x.sum), homeIn: total(b.home.filter(x => here(x) && x.way === "in"), x => x.sum),
    };
  });
  const past = raw.slice(0, monthNo);
  const last3 = past.slice(-3);
  const usual = (k: "income" | "costs" | "homeOut" | "homeIn") => total(last3, m => m[k]) / Math.max(1, last3.filter(m => m[k] > 0).length);
  const soFar = total(past, m => m.income);
  const atPace = soFar + (12 - monthNo) * usual("income");
  // without an answer, the year is counted from the first written month: a payment in December must not be charged
  // with the national insurance minimum of twelve months
  const firstWritten = raw.findIndex(m => m.income + m.costs > 0) + 1 || 1;
  const openedMonth = !s.opened ? firstWritten : s.opened.startsWith(year) ? Number(s.opened.slice(5)) : 1;
  const plan = yearly(s.yearIncome || atPace, s.yearCosts || total(past, m => m.costs) + (12 - monthNo) * usual("costs"), 13 - openedMonth, s);
  const part = (x: number) => (plan.income ? x / plan.income : 0);
  const aside = part(plan.aside);

  const months: Month[] = raw.map(m => {
    const put = m.income * aside;
    const left = m.income - m.costs - put;
    const pay = m.income + m.costs > 0 ? s.pay ?? 0 : 0;
    return { ...m, aside: put, left, pay, inBusiness: left - pay, perHour: m.hours ? (m.income - m.costs) / m.hours : undefined, afterAll: left + m.homeIn - m.homeOut };
  });
  const month = months[monthNo - 1];

  // clients, from the start of the year to the end of this month
  const costs = b.costs.filter(upTo), hours = b.hours.filter(upTo), owed = b.owed.filter(upTo), paid = b.income.filter(upTo);
  const names = [...new Set([...paid, ...owed].map(x => x.what).concat(costs.map(x => x.client ?? ""), hours.map(x => x.client)))].filter(n => n && n !== unnamed);
  const clients: Client[] = names.map(name => {
    const c = { name, paid: total([...paid, ...owed].filter(x => x.what === name), x => x.sum), costs: total(costs.filter(x => x.client === name), x => x.sum), hours: total(hours.filter(x => x.client === name), x => x.hours) };
    const perHour = c.hours ? (c.paid - c.costs) / c.hours : undefined;
    return { ...c, perHour, state: perHour === undefined ? "noHours" as const : !goal ? "noGoal" as const : perHour >= goal ? "fine" as const : "check" as const };
  });
  const sold = total(hours.filter(x => x.client), x => x.hours);
  const overhead = sold ? total(costs.filter(x => !x.client), x => x.sum) / sold : 0;
  const packs = b.packs.map(p => {
    const perHour = p.hours ? (p.price - p.cost) / p.hours - overhead : undefined;
    const least = p.hours && goal ? Math.ceil(Number(((p.hours * (goal + overhead) + p.cost) / 10).toFixed(6))) * 10 : undefined;
    return { ...p, perHour, least, toClient: reg ? p.price * (1 + tax.vat) : p.price, ok: perHour === undefined || !goal ? undefined : perHour >= goal };
  });

  // what the home needs from the business
  const homeOut = usual("homeOut"), homeIn = usual("homeIn"), usualCosts = usual("costs");
  const price = b.packs.length ? total(b.packs, p => p.price) / b.packs.length : 0;
  const alone = homeOut ? mustBring(homeOut, usualCosts, s, 0) : undefined;
  const need = homeOut ? {
    known: true, withOther: homeIn > 0 ? (homeIn >= homeOut ? 0 : mustBring(homeOut - homeIn, usualCosts, s, s.salary ?? 0)) : undefined, hasOther: homeIn > 0,
    alone, clients: alone && price ? Math.ceil(alone / price) : undefined,
  } : { known: false, hasOther: false };

  // six questions: does the business really make money
  const active = last3.some(m => m.income > 0);
  const biggest = clients.reduce((x, c) => Math.max(x, c.paid), 0), all = total([...paid, ...owed], x => x.sum);
  const ours = b.campaigns.filter(k => k.own && k.spent > 0);
  const check = (id: string, title: string, ready: boolean, value: number | undefined, ok: boolean, yes: [string, string], no: [string, string], missing: string, share?: boolean): Check =>
    ready ? { id, title, value, share, ok, answer: ok ? yes[0] : no[0], todo: ok ? yes[1] : no[1] } : { id, title, answer: "חסרים נתונים", todo: missing };
  const checks = [
    check("left", "נשאר כסף אחרי הוצאות ומסים, החודש", active, month.left, month.left > 0, ["כן", "לראות שזה קורה שלושה חודשים ברצף."], ["עוד לא", "קודם [בדקי|בדוק|בודקים] איזו הוצאה אפשר להוריד, ואז את המחיר."], "[תרשמי|תרשום|רושמים] הכנסה ראשונה."),
    check("pay", "נשאר גם אחרי המשכורת שלך", active && !!s.pay, month.inBusiness, month.inBusiness > 0, ["כן", "העודף נשאר בעסק, ובונה כרית."], ["עוד לא", "המשכורת גבוהה ממה שהעסק נותן עכשיו. [תקטיני אותה, או תעלי|תקטין אותה, או תעלה|להקטין אותה, או להעלות] מחיר."], "[כתבי|כתוב|כותבים] בהגדרות כמה עובר אליך מהעסק בכל חודש."),
    check("hour", "כמה נשאר לשעה, לפני מסים", month.perHour !== undefined && goal > 0, month.perHour, (month.perHour ?? 0) >= goal, ["מספיק", "[תמשיכי|תמשיך|להמשיך] לרשום שעות, כדי לשים לב אם זה יורד."], ["נמוך מהיעד", "אולי המחיר לא מתאים. [בדקי|בדוק|בודקים] כאן למטה, חבילה חבילה."], "[תרשמי|תרשום|רושמים] שעות עבודה, ובהגדרות [תכתבי|תכתוב|כותבים] כמה חשוב לך שיישאר לשעה."),
    check("one", "כמה מהכסף מגיע מלקוח אחד", biggest > 0, all ? biggest / all : 0, biggest / all <= 0.5, ["מתחלק יפה", "[תמשיכי|תמשיך|להמשיך] בפניות כל שבוע, גם כשיש עבודה."], ["תלות בלקוח אחד", "אם הלקוח הזה עוזב, רוב ההכנסה נעלמת. [תביאי|תביא|להביא] עוד לקוח לפני שמגדילים אותו."], "[כתבי|כתוב|כותבים] מי שילם, ליד כל תשלום.", true),
    check("home", "העסק לבד מכסה את הבית, החודש", active && month.homeOut > 0, month.left - month.homeOut, month.left >= month.homeOut, ["כן", "אפשר להתחיל לחשוב כמה תלות יש במקור האחר."], ["עוד לא", "זה בסדר בהתחלה. בלשונית ״החודש״ כתוב כמה צריך להיכנס."], "[תרשמי|תרשום|רושמים] את הוצאות הבית."),
    check("ads", "הקמפיינים לעסק שלך, ביחד", ours.length > 0, total(ours, campaignLeft), total(ours, campaignLeft) > 0, ["החזירו את עצמם", "[בדקי|בדוק|לבדוק] איזה קמפיין הביא את זה, [ותמשיכי|ותמשיך|ולהמשיך] אותו."], ["עוד לא החזירו", "[פתחי|פתח|לפתוח] את ״קמפיינים״, [ותראי|ותראה|ולראות] מה לעצור ומה לשנות."], "[הוסיפי|הוסף|מוסיפים] קמפיין לעסק שלך."),
  ];
  const good = last3.filter(m => m.income > 0);
  const goodLeft = good.filter(m => months[Number(m.key.slice(5)) - 1].inBusiness > 0).length;
  const steady = !good.length ? "עוד אין נתונים" : good.length < 3 ? "עוד מוקדם לדעת" : goodLeft === 3 ? "כן, שלושה חודשים ברצף" : goodLeft ? "לא בכל חודש" : "עוד לא";

  // how much should be waiting on the side now
  const done = b.kept[year] ?? {};
  const waiting = ([["vat", total(past, m => m.vat)], ["ni", soFar * part(plan.ni)], ["tax", soFar * part(plan.tax)], ["pension", soFar * part(plan.pension)], ["study", soFar * part(plan.study)]] as [keyof Kept, number][])
    .map(([id, sum]) => ({ id, sum, done: done[id] ?? 0, wait: Math.max(0, sum - (done[id] ?? 0)) }));

  const late = b.owed.filter(x => x.date <= today).sort((x, y) => x.date.localeCompare(y.date))[0];
  const weak = clients.find(c => c.state === "check");
  const bad = b.campaigns.find(k => k.running && k.spent > 0 && k.closed > 0 && campaignLeft(k) < 0);
  const next: Next = !s.kind ? { id: "kind", title: "לבחור את סוג העסק", line: "לפי זה כל החישובים מתאימים את עצמם." }
    : !b.income.length && !b.owed.length ? { id: "first", title: "לרשום את ההכנסה הראשונה", line: "גם סכום קטן. מכאן המספרים מתמלאים לבד." }
    : s.kind === "none" ? { id: "file", title: "[פתחי|פתח|לפתוח] תיק ברשויות, לפני שגובים עוד תשלום", line: "השיעור ״פותחים תיק באינטרנט״ מסביר צעד אחר צעד." }
    : s.kind === "free" && atPace >= tax.freeCeiling ? { id: "ceiling", title: "לדבר עם רואה החשבון על מעבר לעוסק מורשה", line: "בקצב הזה עוברים את התקרה השנה." }
    : late ? { id: "late", title: `[שלחי|שלח|לשלוח] תזכורת תשלום: ${late.what}`, line: `${money(late.sum * (reg ? 1 + tax.vat : 1))} שהיו אמורים כבר להגיע.` }
    : weak ? { id: "client", title: `[בדקי|בדוק|לבדוק] את המחיר או ההיקף: ${weak.name}`, line: "נשאר מהלקוח הזה פחות לשעה ממה שהגדרת." }
    : bad ? { id: "campaign", title: `[תעצרי|תעצור|לעצור] [ובדקי|ובדוק|ולבדוק] את הקמפיין: ${bad.name}`, line: "הוא עלה יותר ממה שהחזיר." }
    : { id: "fine", title: "הכול מסודר", line: "[קבעי|קבע|לקבוע] ביומן חצי שעה לסגירת החודש הבא." };

  return {
    next, month, months, plan, aside, clients, packs, overhead, need, checks, steady, waiting, soFar, atPace, usedCeiling: soFar / tax.freeCeiling,
    cushion: s.cushion && usualCosts + homeOut ? s.cushion / (usualCosts + homeOut) : undefined,
    owedTotal: total(b.owed, x => x.sum) * (reg ? 1 + tax.vat : 1),
    empty: !b.income.length && !b.owed.length && !b.costs.length && !b.home.length,
    hourToLive: alone && sold ? alone / (sold / Math.max(1, past.filter(m => m.hours > 0).length)) : undefined,
  };
}
export type Overview = ReturnType<typeof overview>;

// where one payment goes. sum: what reached the bank (with VAT, for a registered business)
export function split(sum: number, plan: Year, kind?: Kind) {
  const base = kind === "reg" ? sum / (1 + tax.vat) : sum;
  const part = (x: number) => (plan.income ? (base * x) / plan.income : 0);
  const parts = { vat: sum - base, costs: part(plan.costs), ni: part(plan.ni), tax: part(plan.tax), pension: part(plan.pension), study: part(plan.study) };
  return { ...parts, yours: sum - Object.values(parts).reduce((a, x) => a + x, 0) };
}

// income without a name (the money screen writes this when the name is empty)
export const unnamed = "הכנסה";

// ---- what a person types ----
export const readNumber = (v: string) => { const t = v.replace(/[,\s₪%]/g, ""); return /^\d*\.?\d+$|^\d+\.$/.test(t) ? Number(t) : undefined; };
// "24.12.2026", "24/12/26" or "24.12" (this year) to "2026-12-24"; undefined when it is not a real day
export function readDay(v: string, today: string) {
  const m = v.trim().match(/^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{4}|\d{2}))?$/);
  if (!m) return undefined;
  const iso = `${m[3] ? (m[3].length === 2 ? `20${m[3]}` : m[3]) : today.slice(0, 4)}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  const d = new Date(`${iso}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : undefined;
}
export const showDay = (iso: string) => iso.split("-").reverse().join(".");

export const noBooks: Books = { settings: {}, income: [], owed: [], costs: [], home: [], hours: [], packs: [], campaigns: [], kept: {} };

// ---- the example: the same made-up business as in the example spreadsheet ----
export const exampleMonth = "2026-12", exampleDay = "2026-12-24";
export const example: Books = (() => {
  let n = 0;
  const id = () => `x${++n}`;
  const [bakery, pilates, clinic] = ["מאפייה (דוגמה)", "סטודיו פילאטיס (דוגמה)", "קליניקה (דוגמה)"];
  const b: Books = { ...noBooks, income: [], owed: [], costs: [], home: [], hours: [], kept: { "2026": { ni: 531 } },
    settings: { kind: "free", opened: "2026-10", salary: 4000, studyShare: 0.045, pay: 2000, perHour: 100, cushion: 6000 },
    packs: [["ניהול סושיאל, בסיסי", 1800, 12, 0], ["סושיאל עם יום צילום", 3000, 30, 600], ["קמפיין לידים", 1500, 8, 0]].map(([name, price, hours, cost]) => ({ id: id(), name, price, hours, cost }) as Pack),
    campaigns: ([["לידים לעסק שלי", true, false, 600, 24, 1, 2500, 0], ["קידום רילס", true, true, 400, 6, 0, 0, 0], ["טיפול היכרות (לקוח)", false, true, 1500, 40, 6, 4800, 1200], ["סדנת פתיחה (לקוח)", false, true, 800, 12, 2, 500, 0]] as const)
      .map(([name, own, running, spent, leads, closed, income, service]) => ({ id: id(), name, own, running, spent, leads, closed, income, service })) };
  for (const m of ["10", "11", "12"]) {
    const on = (day: number) => `2026-${m}-${String(day).padStart(2, "0")}`;
    b.income.push({ id: id(), what: bakery, sum: 3000, date: on(3) }, { id: id(), what: pilates, sum: 1800, date: on(5) });
    if (m === "11") b.income.push({ id: id(), what: clinic, sum: 2500, date: on(15) });
    if (m === "12") b.owed.push({ id: id(), what: clinic, sum: 2500, date: on(15) });
    if (m !== "10") b.costs.push({ id: id(), kind: "פרסום", what: "קמפיין לעסק שלי", sum: m === "11" ? 600 : 400, date: on(6) });
    b.costs.push({ id: id(), kind: "תוכנות ומנויים", what: "תוכנת עיצוב ותזמון", sum: 120, date: on(2) }, { id: id(), kind: "פרילנסרים", what: "עריכת סרטונים", sum: 600, date: on(8), client: bakery },
      { id: id(), kind: "טלפון ואינטרנט", what: "", sum: 80, date: on(10) }, { id: id(), kind: "רואה חשבון", what: "", sum: 250, date: on(20) });
    for (const day of [4, 11, 18, 24]) for (const [client, hours] of [[bakery, 7.5], [pilates, 3], [clinic, m === "10" ? 0 : 5], ["", 2]] as const) if (hours) b.hours.push({ id: id(), client, hours, date: on(day) });
    for (const [way, kind, sum, day] of [["out", "שכר דירה", 2200, 1], ["out", "אוכל וסופר", 1300, 7], ["in", "משכורת מעבודה", 3800, 9], ["out", "חשבונות", 350, 10], ["out", "תחבורה", 300, 12], ["out", "בילויים", 500, 20]] as const)
      b.home.push({ id: id(), way, kind, sum, date: on(day) });
  }
  return b;
})();

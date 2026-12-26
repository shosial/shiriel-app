// "מנהל פיננסי" to fill in the app itself (Shiriel, 24.12.2026). Four parts: the month, what to set aside, is it profitable,
// campaigns. Always first: what is left for me, and what is the next step. The calculations are in data/finance.ts, the same as in
// the spreadsheet; what is typed is kept on this device only (data/books.ts).
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter, type Href } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Segmented } from "@/components/segmented";
import { Button, Buttons, Done, Field, Fields, Note } from "@/components/form";
import { Choice, MoneyLine, Notice, nis } from "@/components/finance-parts";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { clientsText, hoursText } from "@/data/format";
import { books, useBooks } from "@/data/books";
import { isoDay, mine, monthName } from "@/data/mine";
import { useUser } from "@/data/user";
import { checkCampaign } from "@/data/campaign-check";
import {
  exampleDay, exampleMonth, homeInKinds, homeOutKinds, kindLabel, overview, outKinds, readDay, readNumber, showDay, split, tax, unnamed, unverified,
  type Books, type Kept, type Kind, type Next, type Overview,
} from "@/data/finance";

type Tab = "month" | "aside" | "profit" | "ads";
type Way = "in" | "cost" | "home" | "hours";
const moveMonth = (key: string, by: number) => { const n = Number(key.slice(0, 4)) * 12 + Number(key.slice(5)) - 1 + by; return `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, "0")}`; };
const percent = (x: number) => `${Math.round(x * 100)}%`;

export function Finance() {
  const { sample } = useUser();
  const [peek, setPeek] = useState(false);
  const showExample = sample || peek;
  const b = useBooks(peek);
  const today = showExample ? exampleDay : isoDay();
  const [picked, setPicked] = useState<string>();
  const month = picked ?? (showExample ? exampleMonth : today.slice(0, 7));
  const [tab, setTab] = useState<Tab>("month");
  const [adding, setAdding] = useState<Way>();
  const [done, setDone] = useState<string>();
  const o = overview(b, month, today);
  const look = (on: boolean) => { setPeek(on); setPicked(undefined); setTab("month"); setAdding(undefined); setDone(undefined); };
  const go = (t: Tab) => { setTab(t); setAdding(undefined); setDone(undefined); };

  return (
    <Screen back title="מנהל פיננסי" subtitle="העסק, הבית, ומה באמת נשאר לך.">
      {showExample ? (
        <Notice title="זו דוגמה">{`הלקוחות והמספרים מומצאים, כדי לראות איך זה נראה כשזה מלא.${sample ? "" : " שום דבר מזה לא נשמר אצלך."}`}</Notice>
      ) : null}
      {peek && !sample ? <Buttons><Button flex title="לחזור למספרים שלי" onPress={() => look(false)} /></Buttons> : null}
      {!b.settings.kind ? <PickKind onExample={() => look(true)} /> : (
        <>
          <Hero o={o} month={month} last={today.slice(0, 7)} onMonth={setPicked} onNext={id => { setDone(undefined); if (id === "first") { setTab("month"); setAdding("in"); } else go(id === "client" ? "profit" : id === "campaign" ? "ads" : "month"); }} />
          <Segmented<Tab> options={[{ key: "month", label: "החודש" }, { key: "aside", label: "להפריש" }, { key: "profit", label: "רווח" }, { key: "ads", label: "קמפיינים" }]} value={tab} onChange={go} />
          {tab === "month" ? <MonthTab b={b} o={o} month={month} today={today} locked={showExample} adding={adding} setAdding={setAdding} done={done} setDone={setDone} onExample={() => look(true)} /> : null}
          {tab === "aside" ? <AsideTab b={b} o={o} month={month} locked={showExample} /> : null}
          {tab === "profit" ? <ProfitTab b={b} o={o} locked={showExample} /> : null}
          {tab === "ads" ? <AdsTab b={b} locked={showExample} /> : null}
          <Section header="עוד" footer={process.env.EXPO_OS === "web" ? "מה שנכתב כאן נשמר רק בדפדפן הזה, במכשיר הזה. ניקוי הדפדפן מוחק אותו, ומטלפון אחר לא רואים אותו." : "עד שתהיה התחברות, מה שנכתב כאן נשמר רק עד שסוגרים את האפליקציה."}>
            {showExample ? null : <Row title="ההגדרות שלי" subtitle={kindLabel[b.settings.kind]} sf="slider.horizontal.3" md="tune" href="/finance-settings" />}
            <Row title="לאן הולך כל שקל" subtitle="השיעור שמסביר למה מפרישים לכל דבר" sf="play.circle" md="play_circle" href="/lesson/finance-7" />
            <Row title="להוריד כקובץ אקסל" subtitle="אותם חישובים, למי שנוח במחשב" sf="arrow.down.circle" md="download" href="/business-file" />
          </Section>
        </>
      )}
    </Screen>
  );
}

function PickKind({ onExample }: { onExample: () => void }) {
  const line: Record<Kind, string> = { free: "בלי מע״מ, עד תקרה שנתית", reg: "[תגבי|תגבה|גובים] מע״מ [ותעבירי|ותעביר|ומעבירים] אותו", none: "רק מתחילים, אפשר לתכנן" };
  return (
    <>
      <Section header="קודם כול: איזה עסק יש לך?" footer="לפי זה כל החישובים מתאימים את עצמם. אפשר לשנות בכל רגע.">
        {(Object.keys(kindLabel) as Kind[]).map(k => <Row key={k} title={kindLabel[k]} subtitle={line[k]} onPress={() => books.settings({ kind: k })} />)}
      </Section>
      <Buttons><Button flex outline title="לראות קודם דוגמה מלאה" onPress={onExample} /></Buttons>
    </>
  );
}

// what is left for me this month, and the one next step
function Hero({ o, month, last, onMonth, onNext }: { o: Overview; month: string; last: string; onMonth: (m: string) => void; onNext: (id: Next["id"]) => void }) {
  const c = useColors();
  const router = useRouter();
  const m = o.month;
  const home = m.homeOut > 0 || m.homeIn > 0;
  const any = m.income + m.costs + m.homeOut + m.homeIn > 0;
  const action: Partial<Record<Next["id"], string>> = { first: "לרשום הכנסה", file: "לשיעור", client: "לראות את הלקוחות", campaign: "לראות את הקמפיינים" };
  const act = action[o.next.id];
  const arrow = (by: number, label: string, sf: string, md: string, off: boolean) => (
    <Press label={label} onPress={() => { if (!off) onMonth(moveMonth(month, by)); }}>
      <View style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center", opacity: off ? 0.3 : 1 }}><Icon sf={sf} md={md} size={24} color={c.onHero} /></View>
    </Press>
  );
  return (
    <View style={{ marginHorizontal: 20, backgroundColor: c.hero, borderRadius: 20, borderCurve: "continuous", padding: 20, paddingTop: 10, gap: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginHorizontal: -10 }}>
        {arrow(-1, "לחודש הקודם", "chevron.right", "chevron_right", month <= moveMonth(last, -23))}
        <Text style={[type.headline as any, { color: c.onHero }]}>{`${monthName(month)} ${month.slice(0, 4)}`}</Text>
        {arrow(1, "לחודש הבא", "chevron.left", "chevron_left", month >= last)}
      </View>
      {any ? (
        <View style={{ gap: 2 }}>
          <Text style={[type.callout as any, { color: c.heroSub }]}>{home ? "נשאר לך החודש, אחרי העסק, ההפרשות והבית" : "נשאר לך מהעסק החודש, אחרי הוצאות והפרשות"}</Text>
          <Text selectable style={{ fontFamily: font.display, fontSize: 44, lineHeight: 52, color: c.onHero, writingDirection: "rtl" }}>{nis(home ? m.afterAll : m.left)}</Text>
        </View>
      ) : <Text style={[type.callout as any, { color: c.heroSub }]}>החודש הזה עוד ריק.</Text>}
      <View style={{ borderTopWidth: 1, borderTopColor: "rgba(150,140,130,0.4)", paddingTop: 14, gap: 4 }}>
        <Text style={[type.callout as any, { color: c.heroSub }]}>הצעד הבא</Text>
        <Text style={[type.title3 as any, { color: c.onHero, writingDirection: "rtl" }]}>{o.next.title}</Text>
        <Text style={[type.callout as any, { color: c.heroSub, writingDirection: "rtl" }]}>{o.next.line}</Text>
      </View>
      {act ? (
        <Press label={act} onPress={() => (o.next.id === "file" ? router.push("/lesson/setup-2" as Href) : onNext(o.next.id))}>
          <View style={{ backgroundColor: c.cta, borderRadius: 14, paddingVertical: 15, alignItems: "center" }}><Text style={[type.headline as any, { color: c.onCta, fontSize: 18 }]}>{act}</Text></View>
        </Press>
      ) : null}
    </View>
  );
}

// ---- the month ----
function MonthTab({ b, o, month, today, locked, adding, setAdding, done, setDone, onExample }: {
  b: Books; o: Overview; month: string; today: string; locked: boolean; adding?: Way; setAdding: (w?: Way) => void; done?: string; setDone: (t?: string) => void; onExample: () => void;
}) {
  const reg = b.settings.kind === "reg";
  const m = o.month, n = o.need;
  const [sure, setSure] = useState<string>();
  const [all, setAll] = useState(false);
  const here = (x: { date: string }) => x.date.startsWith(month);
  const list = [
    ...b.income.filter(here).map(x => ({ id: x.id, date: x.date, title: x.what, sub: "נכנס לעסק", value: nis(x.sum), remove: () => mine.removeIncome(x.id) })),
    ...b.costs.filter(here).map(x => ({ id: x.id, date: x.date, title: x.what || x.kind, sub: x.client ? `הוצאה בשביל ${x.client}` : `הוצאת עסק · ${x.kind}`, value: nis(-x.sum), remove: () => books.remove("costs", x.id) })),
    ...b.home.filter(here).map(x => ({ id: x.id, date: x.date, title: x.kind, sub: x.way === "in" ? "הכנסה אחרת" : "הבית", value: nis(x.way === "in" ? x.sum : -x.sum), remove: () => books.remove("home", x.id) })),
    ...b.hours.filter(here).map(x => ({ id: x.id, date: x.date, title: x.client || "עבודה על העסק עצמו", sub: "שעות עבודה", value: hoursText(x.hours), remove: () => books.remove("hours", x.id) })),
  ].sort((x, y) => y.date.localeCompare(x.date));
  const level = (x?: number) => (x === undefined ? "יותר מ-₪40,000" : `בערך ${nis(x)}`);
  return (
    <>
      <Done text={done} />
      {locked ? null : adding ? <Add b={b} way={adding} setWay={setAdding} today={today} onSaved={t => { setAdding(undefined); setDone(t); }} /> : (
        <Buttons><Button flex title="לרשום משהו חדש" sf="plus" md="add" onPress={() => { setAdding("in"); setDone(undefined); }} /></Buttons>
      )}
      {o.empty && !adding ? <Buttons><Button flex outline title="לראות דוגמה מלאה" onPress={onExample} /></Buttons> : null}
      {m.income + m.costs + m.homeIn + m.homeOut > 0 ? (
        <Section header="החשבון של החודש">
          <MoneyLine title="נכנס לעסק" value={nis(m.income)} why={reg ? "בלי מע״מ, רק מה שכבר שולם" : "רק מה שכבר שולם"} />
          <MoneyLine title="הוצאות העסק" value={nis(-m.costs)} />
          <MoneyLine title="לשים בצד" value={nis(-m.aside)} why="מסים, ביטוח לאומי, פנסיה וחיסכון. הערכה" />
          <MoneyLine title="נשאר מהעסק" value={nis(m.left)} strong={!m.homeIn && !m.homeOut} />
          {m.homeIn || m.homeOut ? <MoneyLine title="הכנסה אחרת" value={nis(m.homeIn)} /> : null}
          {m.homeIn || m.homeOut ? <MoneyLine title="הוצאות הבית" value={nis(-m.homeOut)} /> : null}
          {m.homeIn || m.homeOut ? <MoneyLine title="נשאר לך אחרי הכול" value={nis(m.afterAll)} strong /> : null}
        </Section>
      ) : null}
      {b.owed.length ? (
        <Section header="מי עוד לא שילם" footer={locked ? undefined : "הכסף הגיע? [לחצי|לחץ|לוחצים] על השורה, והוא עובר להכנסות של היום."}>
          {[...b.owed].sort((x, y) => x.date.localeCompare(y.date)).map(x => (
            <Row key={x.id} title={x.what} subtitle={`${x.date <= today ? "היה אמור להגיע ב-" : "אמור להגיע ב-"}${showDay(x.date)}`} value={nis(x.sum * (reg ? 1 + tax.vat : 1))}
              onPress={locked ? undefined : () => { books.arrived(x.id, today); setDone(`${x.what}: התשלום נרשם כהכנסה של היום`); }} />
          ))}
        </Section>
      ) : null}
      <Section header="כמה העסק צריך להכניס בחודש" footer={n.known ? "אחרי הוצאות ומסים, בהערכה, לפי שלושת החודשים האחרונים." : undefined}>
        {!n.known ? <Row title="קודם [תרשמי|תרשום|רושמים] את הוצאות הבית" subtitle="שכירות, אוכל, חשבונות. אפילו סכום אחד לכל החודש" onPress={locked ? undefined : () => { setAdding("home"); setDone(undefined); }} /> : null}
        {n.known && n.hasOther ? <MoneyLine title="יחד עם ההכנסה האחרת" value={n.withOther === 0 ? "הבית מכוסה" : level(n.withOther)} /> : null}
        {n.known ? <MoneyLine title="כדי לחיות רק מהעסק" value={level(n.alone)} why={n.clients ? `לפי המחיר הממוצע של החבילות שלך: ${clientsText(n.clients)}` : undefined} /> : null}
        {o.cushion !== undefined ? <MoneyLine title="הכסף ששמור בצד מספיק ל-" value={`${o.cushion.toFixed(1)} חודשים`} why="של הוצאות עסק ובית ביחד" /> : null}
      </Section>
      {list.length ? (
        <Section header="מה נרשם החודש" footer={locked ? undefined : "טעות? [לחצי|לחץ|לוחצים] על השורה כדי למחוק."}>
          {(all ? list : list.slice(0, 6)).map(x => (
            <Row key={x.id} title={sure === x.id ? "ללחוץ שוב כדי למחוק" : x.title} subtitle={sure === x.id ? x.title : `${x.sub} · ${showDay(x.date).slice(0, 5)}`} value={x.value}
              onPress={locked ? undefined : () => { if (sure === x.id) { x.remove(); setSure(undefined); } else setSure(x.id); }} />
          ))}
          {!all && list.length > 6 ? <Row title={`לראות את כל ${list.length} השורות`} onPress={() => setAll(true)} /> : null}
        </Section>
      ) : null}
    </>
  );
}

// one form for everything that happens with money and time
function Add({ b, way, setWay, today, onSaved }: { b: Books; way: Way; setWay: (w?: Way) => void; today: string; onSaved: (t: string) => void }) {
  const reg = b.settings.kind === "reg";
  const blank = { who: "", sum: "", vat: "", date: "", kind: "", paid: "yes", dir: "out" };
  const [f, setF] = useState(blank);
  const [wrong, setWrong] = useState<string>();
  const set = (k: keyof typeof blank) => (v: string) => { setWrong(undefined); setF({ ...f, [k]: v }); };
  const clients = [...new Set([...b.income, ...b.owed].map(x => x.what).filter(x => x !== unnamed))].slice(-6);
  const homeKinds = f.dir === "in" ? homeInKinds : homeOutKinds;
  const save = () => {
    const sum = readNumber(f.sum), vat = f.vat.trim() ? readNumber(f.vat) : undefined;
    const date = f.date.trim() ? readDay(f.date, today) : today;
    if (!sum) return setWrong(way === "hours" ? "חסר מספר שעות, למשל 2.5." : "חסר סכום, במספרים. למשל 500.");
    if (!date) return setWrong("התאריך לא ברור. [כתבי|כתוב|כותבים] למשל 24.12.2026.");
    const waits = way === "in" && f.paid === "no";
    if (date > today && !waits) return setWrong("התאריך הזה עוד לא הגיע.");
    if (f.vat.trim() && vat === undefined) return setWrong("המע״מ לא ברור. [כתבי|כתוב|כותבים] מספר בלבד, או [תשאירי|תשאיר|משאירים] ריק.");
    const who = f.who.trim();
    if (waits && !who) return setWrong("[כתבי|כתוב|כותבים] מי צריך לשלם, כדי שנוכל להזכיר.");
    if (way === "in") { if (waits) books.add("owed", { what: who, sum, date }); else mine.addIncome(who || unnamed, sum, date); }
    if (way === "cost") books.add("costs", { kind: f.kind || "אחר", what: "", sum, date, client: who || undefined, vat: reg ? vat : undefined });
    if (way === "home") books.add("home", { way: f.dir as "in" | "out", kind: homeKinds.includes(f.kind) ? f.kind : homeKinds[homeKinds.length - 1], sum, date });
    if (way === "hours") books.add("hours", { client: who, hours: sum, date });
    onSaved(date.slice(0, 7) === today.slice(0, 7) || waits ? "נשמר" : `נשמר בחודש ${monthName(date)}`);
  };
  const pickClient = clients.length ? <Choice label="או לבחור מהרשימה" options={clients.map(x => ({ key: x, label: x }))} value={f.who} onChange={v => set("who")(f.who === v ? "" : v)} /> : null;
  return (
    <View style={{ gap: 18 }}>
      <Choice<Way> label="מה לרשום?" options={[{ key: "in", label: "כסף שנכנס" }, { key: "cost", label: "הוצאה לעסק" }, { key: "home", label: "הבית" }, { key: "hours", label: "שעות עבודה" }]} value={way} onChange={w => { setF(blank); setWrong(undefined); setWay(w); }} />
      {way === "in" ? <Choice label="כבר שולם?" options={[{ key: "yes", label: "כן, הכסף אצלי" }, { key: "no", label: "עוד לא" }]} value={f.paid} onChange={set("paid")} /> : null}
      {way === "home" ? <Choice label="נכנס או יצא?" options={[{ key: "out", label: "יצא" }, { key: "in", label: "נכנס ממקום אחר" }]} value={f.dir} onChange={v => setF({ ...f, dir: v, kind: "" })} /> : null}
      {way === "cost" || way === "home" ? <Choice label="על מה?" options={(way === "cost" ? outKinds : homeKinds).map(k => ({ key: k, label: k }))} value={f.kind} onChange={set("kind")} /> : null}
      {way === "home" && f.dir === "in" ? <Note>משכורת [תכתבי|תכתוב|כותבים] נטו, כמו שהיא נכנסת לבנק. כסף שעבר אליך מהעסק [אל תרשמי|אל תרשום|לא רושמים], הוא כבר נספר.</Note> : null}
      {/* the key redraws the fields when the choice changes or a client is picked, because a field keeps its own text */}
      <Fields>
        <Field key={`sum-${way}`} label={way === "hours" ? "כמה שעות" : reg && (way === "in" || way === "cost") ? "סכום בלי מע״מ" : "סכום"} placeholder={way === "hours" ? "למשל 2.5" : "₪"} onChange={set("sum")} />
        {reg && way === "cost" ? <Field key="vat" label="המע״מ ששולם" placeholder="₪, מחשבונית המס" onChange={set("vat")} /> : null}
        {way !== "home" ? <Field key={`who-${way}-${clients.includes(f.who) ? f.who : ""}`} value={f.who} label={way === "in" ? "מי שילם" : "בשביל איזה לקוח"} placeholder={way === "in" ? "שם הלקוח" : way === "hours" ? "ריק = עבודה על העסק עצמו" : "לא חובה"} onChange={set("who")} /> : null}
        <Field key={`date-${way}-${f.paid}`} label={way === "in" && f.paid === "no" ? "מתי זה אמור להגיע" : "תאריך"} placeholder={`היום, ${showDay(today)}`} last onChange={set("date")} />
      </Fields>
      {way !== "home" ? pickClient : null}
      {wrong ? <Notice title="רגע">{wrong}</Notice> : null}
      <Buttons><Button flex title="לשמור" onPress={save} /><Button outline title="ביטול" onPress={() => setWay(undefined)} /></Buttons>
    </View>
  );
}

// ---- what to set aside, and why ----
const why: Record<"vat" | "costs" | "ni" | "tax" | "pension" | "study", { name: string; line: string }> = {
  vat: { name: "מע״מ", line: "הכסף הזה של המדינה, הוא רק עובר דרכך. לכן הוא יוצא ראשון." },
  costs: { name: "הוצאות העסק", line: "מה שעולה להפעיל את העסק. שומרים קבלה על כל דבר, כי הוצאה מוכרת מקטינה את המס." },
  ni: { name: "ביטוח לאומי ובריאות", line: "חובה. נותן ביטוח בריאות וזכויות כמו דמי לידה, לפי ההכנסה שעליה שילמת." },
  tax: { name: "מס הכנסה", line: "חובה, לפי הרווח ולא לפי מה שנכנס. אין מעסיק שמוריד אותו, אז שמים בצד מראש." },
  pension: { name: "פנסיה", line: "חובה מגיל 21 עד 60. אין מעסיק שמפקיד בשבילך, אז אם לא מפקידים, אין. ההפקדה גם מקטינה את המס." },
  study: { name: "קרן השתלמות", line: "בחירה. חיסכון שאפשר למשוך אחרי שש שנים. קודם בונים כרית, ואז מתחילים." },
};
const byKind: Record<Kind, string[]> = {
  free: ["אין החזר מע״מ על קניות, אז ההוצאה שלך היא המחיר המלא.", "על כל תשלום מוציאים קבלה, ולא חשבונית מס.", "עד 31 בינואר מדווחים למע״מ כמה נכנס בשנה שעברה."],
  reg: ["גובים 18% מעל המחיר, מורידים את המע״מ ששולם על קניות לעסק, ומעבירים את ההפרש.", "בקניות לעסק מבקשים חשבונית מס. בלעדיה אי אפשר להוריד את המע״מ.", "מדווחים פעם בחודש או פעם בחודשיים, לפי מה שנקבע בתיק."],
  none: ["קודם פותחים תיק: מע״מ, מס הכנסה וביטוח לאומי. עד אז, כל המספרים כאן הם תכנון בלבד.", "עוסק פטור: בלי מע״מ, עד תקרה שנתית. מתאים להרבה התחלות.", "עוסק מורשה: גובים מע״מ ומורידים מע״מ על קניות. אפשר לבחור בו גם מההתחלה."],
};

function AsideTab({ b, o, month, locked }: { b: Books; o: Overview; month: string; locked: boolean }) {
  const c = useColors();
  const { kind = "free" } = b.settings;
  const year = month.slice(0, 4);
  const [sum, setSum] = useState("3000");
  const [paying, setPaying] = useState(false);
  const [wrong, setWrong] = useState(false);
  const p = split(readNumber(sum) ?? 0, o.plan, kind);
  const rows = (Object.keys(why) as (keyof typeof why)[]).filter(k => (k !== "vat" || kind === "reg") && (k !== "study" || o.plan.study > 0));
  const waiting = o.waiting.filter(w => w.sum > 0 || w.done > 0);
  return (
    <>
      <Notice title="חשוב לדעת">{unverified}</Notice>
      {!o.plan.income ? <Note>עוד אין מספרים לחשב לפיהם. רושמים הכנסה ראשונה, או כותבים הכנסה צפויה לשנה בהגדרות.</Note> : (
        <>
          <Fields header="נכנס תשלום. כמה ממנו באמת שלי?">
            <Field label={kind === "reg" ? "הסכום המלא, כולל מע״מ" : "כמה נכנס לחשבון"} value={sum} onChange={setSum} last />
          </Fields>
          <Section footer="לפי הקצב שלך השנה, בהערכה. האחוזים משתנים כשההכנסה משתנה, אז מסתכלים כאן פעם בחודש.">
            {rows.map(k => <MoneyLine key={k} title={why[k].name} value={nis(p[k])} why={why[k].line} />)}
            <MoneyLine title="באמת שלך" value={nis(p.yours)} strong why="מכאן יוצאת המשכורת שלך. מה שנשאר אחריה נשאר בעסק." />
          </Section>
        </>
      )}
      {waiting.length ? (
        <Section header="כמה אמור לחכות בצד עכשיו" footer={`מה שהצטבר מתחילת ${year}, פחות מה שכבר שולם או הופקד. הכי פשוט: חשבון נפרד, ומעבירים אליו מכל תשלום באותו יום.`}>
          {waiting.map(w => <MoneyLine key={w.id} title={why[w.id].name} value={nis(w.wait)} why={w.done ? `כבר שולם: ${nis(w.done)}` : undefined} />)}
          <MoneyLine title="סך הכול" value={nis(waiting.reduce((s, w) => s + w.wait, 0))} strong />
        </Section>
      ) : null}
      {waiting.length && !locked ? (paying ? (
        <>
          <Fields header={`מה כבר שולם או הופקד ב-${year}`} footer={wrong ? "כאן [תכתבי|תכתוב|כותבים] מספר בלבד. מה שלא ברור לא נשמר." : "הסכום מתחילת השנה, ולא רק החודש. נשמר לבד."}>
            {waiting.map((w, i) => (
              <Field key={w.id} label={why[w.id].name} placeholder="₪" value={w.done ? String(b.kept[year]?.[w.id]) : ""} last={i === waiting.length - 1}
                onChange={v => { const n = readNumber(v); if (v.trim() && n === undefined) return setWrong(true); setWrong(false); books.kept(year, { [w.id]: n } as Kept); }} />
            ))}
          </Fields>
          <Buttons><Button flex title="סיימתי" onPress={() => setPaying(false)} /></Buttons>
        </>
      ) : <Buttons><Button flex outline title="לעדכן מה כבר שולם" onPress={() => setPaying(true)} /></Buttons>) : null}
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        <Text style={[type.section as any, { color: c.label }]}>{`לפי סוג העסק שלך: ${kindLabel[kind]}`}</Text>
        {kind === "free" ? <Text style={[type.body as any, { color: c.label, writingDirection: "rtl" }]}>{`נכנסו השנה ${nis(o.soFar)}, מתוך ${nis(tax.freeCeiling)} שמותר (${percent(o.usedCeiling)}). מי שעוברים את התקרה צריכים לעבור לעוסק מורשה.`}</Text> : null}
        {byKind[kind].map(t => <Text key={t} style={[type.body as any, { color: c.label, writingDirection: "rtl" }]}>{t}</Text>)}
      </View>
    </>
  );
}

// ---- is it profitable, and is the price right ----
function ProfitTab({ b, o, locked }: { b: Books; o: Overview; locked: boolean }) {
  const c = useColors();
  const goal = b.settings.perHour;
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ name: "", price: "", hours: "", cost: "" });
  const [wrong, setWrong] = useState<string>();
  const [sure, setSure] = useState<string>();
  const save = () => {
    const price = readNumber(f.price), hours = readNumber(f.hours), cost = f.cost.trim() ? readNumber(f.cost) : 0;
    if (!price || !hours || cost === undefined) return setWrong("צריך מחיר ושעות, במספרים.");
    books.add("packs", { name: f.name.trim() || "חבילה", price, hours, cost });
    setAdding(false); setWrong(undefined); setF({ name: "", price: "", hours: "", cost: "" });
  };
  const clientLine = { fine: "משאיר מספיק", check: "כדאי לבדוק: מחיר, היקף או זמן", noHours: "חסרות שעות, אי אפשר לדעת", noGoal: "חסר יעד לשעה בהגדרות" };
  return (
    <>
      <Section header={`העסק רווחי? ${o.steady}`}>
        {o.checks.map(k => (
          <View key={k.id} style={{ paddingVertical: 13, gap: 3 }}>
            <Text style={[type.body as any, { color: c.label, writingDirection: "rtl" }]}>{k.title}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              {k.ok === undefined ? null : <Icon sf={k.ok ? "checkmark.circle.fill" : "exclamationmark.circle"} md={k.ok ? "check_circle" : "error"} size={20} color={k.ok ? c.green : c.orange} />}
              <Text style={{ flex: 1, fontFamily: font.bold, fontSize: 17, lineHeight: 23, color: k.ok === undefined ? c.secondaryLabel : k.ok ? c.green : c.orange, writingDirection: "rtl" }}>{k.answer}</Text>
              {k.value !== undefined ? <Text style={{ fontFamily: font.bold, fontSize: 17, color: c.label }}>{k.share ? percent(k.value) : nis(k.value)}</Text> : null}
            </View>
            <Text style={[type.footnote as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{k.todo}</Text>
          </View>
        ))}
      </Section>
      {!goal && !locked ? <Section><Row title="לקבוע יעד לשעת עבודה" subtitle="בלי יעד אי אפשר לדעת אם המחיר מספיק" sf="target" md="target" href="/finance-settings" /></Section> : null}
      <Section header="המחיר שלך מספיק?" footer={o.overhead > 0 ? `על כל שעת לקוח יש אצלך עוד ${nis(o.overhead)} הוצאות כלליות. הן כבר בתוך החישוב.` : undefined}>
        {o.packs.length ? o.packs.map(p => (
          <MoneyLine key={p.id} title={p.name} value={nis(p.price)}
            why={`נשאר לשעה: ${nis(p.perHour ?? 0)}.${b.settings.kind === "reg" ? ` המחיר עם מע״מ: ${nis(p.toClient)}.` : ""}`}>
            {p.ok === undefined ? null : <Text style={{ fontFamily: font.bold, fontSize: 16, lineHeight: 22, color: p.ok ? c.green : c.orange, writingDirection: "rtl" }}>{p.ok ? `המחיר מספיק. הכי נמוך שכדאי: ${nis(p.least!)}` : `נמוך מדי. הכי נמוך שכדאי: ${nis(p.least!)}, או פחות שעות`}</Text>}
            {locked ? null : <Press label={`למחוק את ${p.name}`} onPress={() => { if (sure === p.id) books.remove("packs", p.id); else setSure(p.id); }} style={{ alignSelf: "flex-start" }}><Text style={[type.footnote as any, { color: c.secondaryLabel, textDecorationLine: "underline", paddingVertical: 8 }]}>{sure === p.id ? "ללחוץ שוב כדי למחוק" : "למחוק"}</Text></Press>}
          </MoneyLine>
        )) : <Row title="עוד לא נבדקה חבילה" subtitle="[הוסיפי|הוסף|מוסיפים] מחיר ושעות, [ותראי|ותראה|ורואים] מיד אם זה משתלם" />}
      </Section>
      {locked ? null : adding ? (
        <>
          <Fields header="חבילה או הצעה" footer={wrong}>
            <Field label="איך קוראים לה" placeholder="למשל: ניהול סושיאל, בסיסי" onChange={name => setF({ ...f, name })} />
            <Field label={b.settings.kind === "reg" ? "מחיר בחודש, בלי מע״מ" : "מחיר בחודש"} placeholder="₪" onChange={price => setF({ ...f, price })} />
            <Field label="כמה שעות היא לוקחת בחודש" placeholder="כולל הודעות, נסיעות ותיקונים" onChange={hours => setF({ ...f, hours })} />
            <Field label="הוצאות עליה בחודש" placeholder="₪, למשל עריכה. לא חובה" last onChange={cost => setF({ ...f, cost })} />
          </Fields>
          <Buttons><Button flex title="לבדוק את המחיר" onPress={save} /><Button outline title="ביטול" onPress={() => { setAdding(false); setWrong(undefined); }} /></Buttons>
        </>
      ) : <Buttons><Button flex outline title="לבדוק מחיר של חבילה" sf="plus" md="add" onPress={() => setAdding(true)} /></Buttons>}
      {o.hourToLive ? <Note>{`כדי לחיות רק מהעסק, בכמות השעות שלך היום, כל שעת לקוח צריכה להכניס בערך ${nis(o.hourToLive)}.`}</Note> : null}
      {o.clients.length ? (
        <Section header="איזה לקוח באמת משאיר כסף" footer="מתחילת השנה, לפני מסים. כולל מה שעוד לא שולם.">
          {o.clients.map(k => <MoneyLine key={k.name} title={k.name} value={k.perHour === undefined ? nis(k.paid) : `${nis(k.perHour)} לשעה`} why={`${clientLine[k.state]}.`} />)}
        </Section>
      ) : null}
    </>
  );
}

// ---- campaigns: the same check as "בדיקת קמפיין", and here they are kept ----
function AdsTab({ b, locked }: { b: Books; locked: boolean }) {
  const c = useColors();
  const blank = { name: "", own: "yes", running: "yes", spent: "", leads: "", closed: "", income: "", service: "" };
  const [f, setF] = useState<typeof blank>();
  const [editing, setEditing] = useState<string>();
  const [wrong, setWrong] = useState<string>();
  const set = (k: keyof typeof blank) => (v: string) => f && setF({ ...f, [k]: v });
  const close = () => { setF(undefined); setEditing(undefined); setWrong(undefined); };
  const save = () => {
    if (!f) return;
    const n = (v: string) => (v.trim() ? readNumber(v) : 0);
    const [spent, leads, closed, income, service] = [f.spent, f.leads, f.closed, f.income, f.service].map(n);
    if (!spent || leads === undefined || closed === undefined || income === undefined || service === undefined) return setWrong("צריך לפחות כמה יצא על הפרסום, ורק מספרים.");
    if (closed > leads) return setWrong("כתוב שסגרו יותר אנשים ממה שפנו. כדאי לבדוק שוב.");
    const entry = { name: f.name.trim() || "קמפיין", own: f.own === "yes", running: f.running === "yes", spent, leads, closed, income, service };
    if (editing) books.update("campaigns", editing, entry); else books.add("campaigns", entry);
    close();
  };
  if (f) {
    return (
      <View style={{ gap: 18 }}>
        <Choice label="בשביל מי?" options={[{ key: "yes", label: "העסק שלי" }, { key: "no", label: "לקוח" }]} value={f.own} onChange={set("own")} />
        <Choice label="מצב" options={[{ key: "yes", label: "רץ עכשיו" }, { key: "no", label: "הסתיים" }]} value={f.running} onChange={set("running")} />
        <Fields header={editing ? "לעדכן את הקמפיין" : "קמפיין חדש"} footer={f.own === "yes" ? "את הסכום שיצא רושמים גם ב״הוצאה לעסק״, בסוג ״פרסום״, כדי שייספר בחודש." : "כאן כותבים כמה שילמו ללקוח, לא לך."}>
          <Field label="שם הקמפיין" placeholder="למשל: פניות לעסק שלי" value={f.name} onChange={set("name")} />
          <Field label="כמה יצא על הפרסום" placeholder="₪, ממנהל המודעות" value={f.spent} onChange={set("spent")} />
          <Field label="כמה אנשים פנו" placeholder="ממנהל המודעות" value={f.leads} onChange={set("leads")} />
          <Field label="כמה מהם סגרו" placeholder="0 זה גם מספר" value={f.closed} onChange={set("closed")} />
          <Field label="כמה הם שילמו, ביחד" placeholder="₪" value={f.income} onChange={set("income")} />
          <Field label="כמה עלה לתת להם את השירות" placeholder="₪, אם היה" value={f.service} onChange={set("service")} last />
        </Fields>
        {wrong ? <Notice title="רגע">{wrong}</Notice> : null}
        <Buttons><Button flex title="לשמור" onPress={save} /><Button outline title="ביטול" onPress={close} /></Buttons>
        {editing ? <Buttons><Button flex outline title="למחוק את הקמפיין" onPress={() => { books.remove("campaigns", editing); close(); }} /></Buttons> : null}
      </View>
    );
  }
  return (
    <>
      {b.campaigns.length ? b.campaigns.map(k => {
        const r = checkCampaign(k);
        const color = r.state === "grow" || r.state === "keep" ? c.green : c.orange;
        return (
          <Section key={k.id} header={k.name}>
            <View style={{ paddingVertical: 14, gap: 4 }}>
              <Text style={{ fontFamily: font.bold, fontSize: 18, lineHeight: 24, color, writingDirection: "rtl" }}>{r.title}</Text>
              <Text style={[type.callout as any, { color: c.label, writingDirection: "rtl" }]}>{`${r.why} ${r.next}`}</Text>
              <Text style={[type.footnote as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{`${k.own ? "העסק שלי" : "לקוח"} · ${k.running ? "רץ עכשיו" : "הסתיים"}`}</Text>
            </View>
            <MoneyLine title="יצא על פרסום" value={nis(k.spent)} />
            {r.perLead !== undefined ? <MoneyLine title="כל פנייה עלתה" value={nis(r.perLead)} /> : null}
            {r.perClient !== undefined ? <MoneyLine title="כל לקוח עלה" value={nis(r.perClient)} /> : null}
            {locked ? null : <Row title="לעדכן מספרים" onPress={() => { setEditing(k.id); setF({ name: k.name, own: k.own ? "yes" : "no", running: k.running ? "yes" : "no", spent: String(k.spent), leads: String(k.leads), closed: String(k.closed), income: String(k.income), service: String(k.service) }); }} />}
          </Section>
        );
      }) : <Note>שורה לכל קמפיין, שלך או של לקוח. [כתבי|כתוב|כותבים] כמה יצא ומה חזר, ורואים אם להמשיך, לשנות או לעצור.</Note>}
      {locked ? null : <Buttons><Button flex title="להוסיף קמפיין" sf="plus" md="add" onPress={() => setF(blank)} /></Buttons>}
      <Note>את המספרים [תכתבי|תכתוב|כותבים] ביד. חיבור ישיר למנהל המודעות ייפתח בהמשך.</Note>
    </>
  );
}

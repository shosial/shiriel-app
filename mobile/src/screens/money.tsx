// "הכסף שלי": money and clients toward the goal the user set. The month in big numerals, a quiet bar for each
// month (the current one in the accent), who pays every month and who still has to pay, and adding income
// that did not come through an invoice. Sample data; the real numbers come from invoices and clients.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Field, Fields, Button, Buttons, Done } from "@/components/form";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { Empty } from "@/components/empty";
import { shekel } from "@/data/demo";
import { mine, useLeads, useMoney } from "@/data/mine";
import { useUser } from "@/data/user";

function Bars() {
  const c = useColors();
  const { months: income, goal } = useMoney();
  const max = Math.max(goal ?? 0, 1, ...income.map(m => m.total));
  return (
    <View style={{ marginHorizontal: 20, gap: 8 }}>
      <View style={{ height: 150, flexDirection: "row", alignItems: "flex-end", gap: 14 }}>
        {income.map(m => (
          <View key={m.month} style={{ flex: 1, alignItems: "center", gap: 6 }}>
            {m.total ? <Text style={{ fontFamily: font.num, fontSize: 14, color: m.current ? c.label : c.secondaryLabel }}>{shekel(m.total)}</Text> : null}
            <View style={{ width: "100%", height: Math.max(2, (m.total / max) * 120), borderRadius: 3, backgroundColor: m.current ? c.accent : c.label, opacity: m.current ? 1 : 0.8 }} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 14 }}>
        {income.map(m => <Text key={m.month} style={{ flex: 1, textAlign: "center", fontFamily: m.current ? font.bold : font.regular, fontSize: 14, color: c.secondaryLabel }}>{m.month}</Text>)}
      </View>
    </View>
  );
}

export function Money() {
  const c = useColors();
  const [adding, setAdding] = useState(false);
  const [done, setDone] = useState<string>();
  const { sample } = useUser();
  const { now, goal, by, entries } = useMoney();
  const leads = useLeads();
  const [form, setForm] = useState({ what: "", sum: "" });
  const save = () => {
    const sum = Number(form.sum.replace(/[^\d.]/g, ""));
    if (!(sum > 0)) return setDone("צריך סכום במספרים, למשל 500");
    if (!sample) mine.addIncome(form.what.trim() || "הכנסה", sum);
    setAdding(false); setDone("נשמר ונוסף לחודש הזה");
  };
  const empty = !sample && !entries.length;
  const clients = leads.filter(l => l.status === "closed");
  const left = Math.max(0, (goal ?? 0) - now.total);
  return (
    <Screen back title="הכסף שלי" subtitle={goal ? `היעד: ${shekel(goal)} בחודש${by ? ` עד ${by}` : ""}` : undefined}>
      {empty ? (adding ? null : <Empty sf="shekelsign" md="payments" title="ההכנסה הראשונה תופיע כאן" line="עוד לא נרשם כסף, וככה מתחילים כולם. הצעד הראשון: [קבעי|קבע|לקבוע] מחיר לחבילה אחת קטנה, [והציעי|והצע|ולהציע] אותה לעסק אחד." action="להוסיף הכנסה" onPress={() => { setAdding(true); setDone(undefined); }} lessonId="management-1" />) : <><View style={{ paddingHorizontal: 20, gap: 8 }}>
        <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{now.month}, עד עכשיו</Text>
        <Text selectable style={{ fontFamily: font.numLight, fontSize: 64, lineHeight: 70, color: c.label, writingDirection: "ltr", textAlign: "right" }}>{shekel(now.total)}</Text>
        {goal ? <><View style={{ height: 4, backgroundColor: c.fill, flexDirection: "row" }}>
          <View style={{ width: `${Math.min(1, now.total / goal) * 100}%`, backgroundColor: c.label }} />
        </View>
        <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>
          {left ? `עוד ${shekel(left)} ליעד.${sample ? ` לקוח אחד נוסף בחבילה של ₪3,000 מביא ל-${shekel(now.total + 3000)}.` : ""}` : "הגעת ליעד החודש!"}
        </Text></> : null}
      </View>
      <Bars /></>}
      {entries.length ? <Section header="מה נרשם">{[...entries].reverse().map(e => <Row key={e.id} title={e.what} subtitle={e.date.split("-").reverse().join(".")} value={shekel(e.sum)} />)}</Section> : null}
      {sample ? <Section header="הלקוחות שמשלמים" footer="[תסמני|תסמן|מסמנים] 'שולם' מהחשבונית או כאן. מי שלא שילם מקבל תזכורת עדינה בוואטסאפ.">
        {clients.map(l => (
          <Row key={l.id} hand title={l.name} subtitle={l.business} value={`${shekel(l.price ?? 0)} · ${l.paid ? "שולם" : "עוד לא"}`}
            valueColor={l.paid ? c.green : c.orange} onPress={l.paid ? undefined : () => setDone(`נפתח וואטסאפ עם תזכורת ל${l.name}`)} />
        ))}
      </Section> : null}
      <Done text={done} />
      {adding ? (
        <>
          <Fields header="הכנסה חדשה">
            <Field label="מאיפה" placeholder="למשל: יום צילומים חד-פעמי" onChange={what => setForm({ ...form, what })} />
            <Field label="סכום" placeholder="₪" ltr last onChange={sum => setForm({ ...form, sum })} />
          </Fields>
          <Buttons><Button flex title="לשמור" onPress={save} /></Buttons>
        </>
      ) : empty ? null : <Buttons><Button flex outline title="להוסיף הכנסה" sf="plus" md="add" onPress={() => setAdding(true)} /></Buttons>}
      <Section header="עוד">
        <Row title="מנהל פיננסי" subtitle="העסק, הבית, ומה באמת נשאר לך" sf="tablecells" md="table_chart" href="/finance" />
        <Row title="בדיקת קמפיין" subtitle="האם הפרסום מחזיר את עצמו" sf="chart.bar" md="bar_chart" href="/tool/campaign-check" />
        <Row title="חשבוניות" sf="doc.text" md="receipt_long" href="/invoices" />
        <Row title="כל הלקוחות" sf="person.2" md="group" href="/leads" />
      </Section>
    </Screen>
  );
}

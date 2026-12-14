// "הכסף שלי": money and clients toward the goal the user set. The month in big numerals, a quiet bar for each
// month (the current one in the accent), who pays every month and who still has to pay, and adding income
// that did not come through an invoice. Sample data; the real numbers come from invoices and clients.
import { useState } from "react";
import { Text, View } from "react-native";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Field, Fields, Button, Buttons, Done } from "@/components/form";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { leads, shekel } from "@/data/demo";
import { goal, income } from "@/data/journey";

function Bars() {
  const c = useColors();
  const max = Math.max(goal.monthly, ...income.map(m => m.total));
  return (
    <View style={{ marginHorizontal: 20, gap: 8 }}>
      <View style={{ height: 150, flexDirection: "row", alignItems: "flex-end", gap: 14 }}>
        {income.map(m => (
          <View key={m.month} style={{ flex: 1, alignItems: "center", gap: 6 }}>
            {m.total ? <Text style={{ fontFamily: font.num, fontSize: 11, color: m.current ? c.label : c.secondaryLabel }}>{(m.total / 1000).toLocaleString("he-IL")}K</Text> : null}
            <View style={{ width: "100%", height: Math.max(2, (m.total / max) * 120), borderRadius: 3, backgroundColor: m.current ? c.accent : c.label, opacity: m.current ? 1 : 0.8 }} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 14 }}>
        {income.map(m => <Text key={m.month} style={{ flex: 1, textAlign: "center", fontFamily: m.current ? font.bold : font.regular, fontSize: 12, color: c.secondaryLabel }}>{m.month}</Text>)}
      </View>
    </View>
  );
}

export function Money() {
  const c = useColors();
  const [adding, setAdding] = useState(false);
  const [done, setDone] = useState<string>();
  const now = income[income.length - 1];
  const clients = leads.filter(l => l.status === "closed");
  const left = Math.max(0, goal.monthly - now.total);
  return (
    <Screen back title="הכסף שלי" subtitle={`היעד: ${shekel(goal.monthly)} בחודש עד ${goal.by}`}>
      <View style={{ paddingHorizontal: 20, gap: 8 }}>
        <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{now.month}, עד עכשיו</Text>
        <Text selectable style={{ fontFamily: font.numLight, fontSize: 64, lineHeight: 70, color: c.label, writingDirection: "ltr", textAlign: "right" }}>{shekel(now.total)}</Text>
        <View style={{ height: 4, backgroundColor: c.fill, flexDirection: "row" }}>
          <View style={{ width: `${Math.min(1, now.total / goal.monthly) * 100}%`, backgroundColor: c.label }} />
        </View>
        <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>
          {left ? `עוד ${shekel(left)} ליעד. לקוח אחד נוסף בחבילה של ₪3,000 מביא אותך ל-${shekel(now.total + 3000)}.` : "הגעת ליעד החודש!"}
        </Text>
      </View>
      <Bars />
      <Section header="הלקוחות שמשלמים" footer="מסמנים 'שולם' מהחשבונית או כאן. מי שלא שילם מקבל תזכורת עדינה בוואטסאפ.">
        {clients.map(l => (
          <Row key={l.id} hand title={l.name} subtitle={l.business} value={`${shekel(l.price ?? 0)} · ${l.paid ? "שולם" : "עוד לא"}`}
            valueColor={l.paid ? c.green : c.orange} onPress={l.paid ? undefined : () => setDone(`נפתח וואטסאפ עם תזכורת ל${l.name}`)} />
        ))}
      </Section>
      <Done text={done} />
      {adding ? (
        <>
          <Fields header="הכנסה חדשה">
            <Field label="מאיפה" placeholder="למשל: יום צילומים חד-פעמי" />
            <Field label="סכום" placeholder="₪" ltr last />
          </Fields>
          <Buttons><Button flex title="לשמור" onPress={() => { setAdding(false); setDone("נשמר ונוסף לחודש הזה"); }} /></Buttons>
        </>
      ) : <Buttons><Button flex outline title="להוסיף הכנסה" sf="plus" md="add" onPress={() => setAdding(true)} /></Buttons>}
      <Section header="עוד">
        <Row title="חשבוניות" sf="doc.text" md="receipt_long" href="/invoices" />
        <Row title="כל הלקוחות" sf="person.2" md="group" href="/leads" />
      </Section>
    </Screen>
  );
}

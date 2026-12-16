// All clients at once (docs/client-system.md): how full the month is in hours, this week across every client
// (stage, who the next step is on, on time / at risk / stuck), the fixed work week, and the message templates.
// Each client opens their folder: board, gantt, feed and the rest.
import { Text, View } from "react-native";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Progress } from "@/components/progress";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { capacity, clientBoard, clientHours, healthLabel, weekStages, workWeek } from "@/data/client-system";

export function Clients() {
  const c = useColors();
  const used = clientBoard.reduce((s, x) => s + x.hours, 0);
  const avg = Math.round(used / clientBoard.length);
  const room = Math.max(0, Math.floor((clientHours - used) / avg));
  const color = { ok: c.green, risk: c.orange, stuck: c.red };
  const stage = (k: string) => weekStages.find(s => s.key === k)?.label;
  const onMe = clientBoard.filter(x => x.waiting === "me");
  const onThem = clientBoard.filter(x => x.waiting === "client");
  const row = (x: typeof clientBoard[number]) => (
    <Row key={x.id} hand title={x.name} subtitle={`${x.business} · שלב השבוע: ${stage(x.stage)}`} note={x.next}
      value={healthLabel[x.health]} valueColor={color[x.health]} href={`/client/${x.id}`} />
  );
  return (
    <Screen back title="ניהול הלקוחות שלי" subtitle="כל הלקוחות במסך אחד: מה מחכה לך, מה מחכה להם, ומי צריך תשומת לב.">
      <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 16, gap: 10 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={[type.headline as any, { color: c.label }]}>שעות ללקוחות החודש</Text>
          <Text style={{ fontFamily: font.num, color: c.label }}>{used} / {clientHours}</Text>
        </View>
        <Progress value={used / clientHours} color={used / clientHours >= 0.85 ? c.orange : c.accent} />
        <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>
          {`${capacity.hoursPerDay} שעות ביום, שעה מהן להבאת לקוחות. לקוח לוקח בממוצע ${avg} שעות בחודש, `}
          {room ? `אז נכנסים עוד ${room === 1 ? "לקוח אחד" : `${room} לקוחות`}.` : "אז הגעת לתקרה: לקוח חדש רק במחיר גבוה יותר."}
        </Text>
      </View>
      <Section header={`מחכה לך (${onMe.length})`}>{onMe.map(row)}</Section>
      <Section header={`מחכה ללקוחות (${onThem.length})`} footer="תקוע יותר משלושה ימים? יש תבנית תזכורת מוכנה.">{onThem.map(row)}</Section>
      <Section header="השבוע הקבוע" footer="עובדים לפי סוג עבודה, לא לפי לקוח: כך כמה לקוחות זורמים יחד.">
        {workWeek.map(d => <Row key={d.day} title={`${d.day}: ${d.what}`} subtitle={d.detail} />)}
      </Section>
      <Section>
        <Row title="תבניות הודעות" subtitle="סיכום שיחה, פתיחה, אישורים, עדכון שבועי, תשלומים" sf="text.bubble" md="chat" href="/templates" />
      </Section>
    </Screen>
  );
}

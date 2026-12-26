// "בדיקת קמפיין": five numbers in, one answer out, on the phone and without the server. What is typed stays on the screen only.
// Real numbers straight from the ad accounts need the server and a connection for each student; until then they are typed.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { Segmented } from "@/components/segmented";
import { Fields, Field } from "@/components/form";
import { Section, Row } from "@/components/grouped-list";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { checkCampaign } from "@/data/campaign-check";
import { shekel } from "@/data/demo";

const number = (s: string) => { const n = Number(s.replace(/[^\d.]/g, "")); return s.trim() && !Number.isNaN(n) ? n : undefined; };

export function CampaignCheck() {
  const c = useColors();
  const [form, setForm] = useState({ spent: "", leads: "", closed: "", income: "", service: "" });
  const [running, setRunning] = useState(true);
  const set = (key: keyof typeof form) => (v: string) => setForm({ ...form, [key]: v });
  const r = checkCampaign({ spent: number(form.spent), leads: number(form.leads), closed: number(form.closed), income: number(form.income), service: number(form.service), running });
  const ready = r.state !== "missing";
  const rows = ([["כל פנייה עלתה", r.perLead], ["כל לקוח עלה", r.perClient], ["הכי הרבה שמותר לשלם על לקוח", r.most], ["נשאר מהקמפיין", r.left]] as [string, number | undefined][]).filter(x => x[1] !== undefined);
  return (
    <>
      <Segmented options={[{ key: "on", label: "רץ עכשיו" }, { key: "off", label: "הסתיים" }]} value={running ? "on" : "off"} onChange={v => setRunning(v === "on")} />
      <Fields header="המספרים של הקמפיין" footer="אפשר לבדוק קמפיין שלך או של לקוח. אם זה קמפיין של לקוח, [כתבי|כתוב|כותבים] כמה שילמו לו.">
        <Field label="כמה יצא על הפרסום" placeholder="₪" onChange={set("spent")} />
        <Field label="כמה אנשים פנו" placeholder="ממנהל המודעות" onChange={set("leads")} />
        <Field label="כמה מהם סגרו" placeholder="0 זה גם מספר" onChange={set("closed")} />
        <Field label="כמה הם שילמו, ביחד" placeholder="₪" onChange={set("income")} />
        <Field label="כמה עלה לתת להם את השירות" placeholder="₪, אם היה" last onChange={set("service")} />
      </Fields>
      <View accessibilityLiveRegion="polite" style={{ marginHorizontal: 20, backgroundColor: ready ? c.hero : c.soft, borderRadius: 20, borderCurve: "continuous", padding: 20, gap: 8 }}>
        <Text style={[type.title2 as any, { color: ready ? c.onHero : c.onSoft }]}>{r.title}</Text>
        <Text style={[type.body as any, { color: ready ? c.onHero : c.onSoft }]}>{r.why}</Text>
        <Text style={{ fontFamily: font.bold, fontSize: 17, lineHeight: 24, color: r.state === "grow" ? c.heroAccent : ready ? c.onHero : c.onSoft }}>{r.next}</Text>
      </View>
      {ready ? <Section header="החשבון">{rows.map(([name, v]) => <Row key={name} title={name} value={v! < 0 ? `-${shekel(Math.round(-v!))}` : shekel(Math.round(v!))} />)}</Section> : null}
    </>
  );
}

// "החבילות": the packages side by side, the user's own marked, then the ways to move between them.
// Structure from Shiriel (14.12.2026): base = all the content, advanced = + people, personal = 1:1 coaching,
// which can start on day one or join later. Names and prices are placeholders, shown as such.
// Payment happens on the website (Morning), never inside the app.
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/screen";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { Done, Note } from "@/components/form";
import { Section, Row } from "@/components/grouped-list";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { covered, myPlan, notCovered, planName, plans, proofs } from "@/data/plans";

// the ways to move between packages: up one step, straight to personal, or personal from day one
const moves: { from: string; to: string; line: string }[] = [
  { from: planName("base"), to: planName("advanced"), line: "מוסיפים את הקהילה, הלייבים והמנטור. כל מה שלמדת נשאר." },
  { from: `${planName("base")} או ${planName("advanced")}`, to: planName("personal"), line: "מצטרפים לליווי בכל שלב בדרך, לא רק אחרי ₪10,000." },
  { from: "היום הראשון", to: planName("personal"), line: "מתחילים יחד מההתחלה: לומדים באפליקציה ונפגשים אחד על אחד." },
];

function Moves() {
  const c = useColors();
  return (
    <View style={{ marginHorizontal: 20, gap: 10 }}>
      <Text style={[type.section as any, { color: c.label }]}>איך עוברים חבילה</Text>
      <View style={{ backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, paddingHorizontal: 16 }}>
        {moves.map((m, i) => (
          <View key={m.from + m.to} style={{ paddingVertical: 14, gap: 4, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: c.separator }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={[type.headline as any, { color: c.label }]}>{m.from}</Text>
              <Icon sf="arrow.left" md="arrow_back" size={14} color={c.label} weight="semibold" />
              <Text style={[type.headline as any, { color: c.label }]}>{m.to}</Text>
            </View>
            <Text style={[type.subhead as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{m.line}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function Plans() {
  const c = useColors();
  const [done, setDone] = useState<string>();
  return (
    <Screen back title="החבילות" subtitle="מה פתוח לך עכשיו, ומה מחכה בחבילות הבאות">
      {plans.map((p, i) => {
        const mine = p.id === myPlan;
        return (
          <View key={p.id} style={mine
            ? { backgroundColor: c.hero, marginHorizontal: 20, borderRadius: 20, borderCurve: "continuous", padding: 20, gap: 14 }
            : { marginHorizontal: 20, padding: 20, gap: 14, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
              <Text style={{ fontFamily: font.num, fontSize: 14, color: mine ? c.heroSub : c.secondaryLabel }}>{String(i + 1).padStart(2, "0")}</Text>
              {mine ? <Text style={[type.footnote as any, { color: c.heroAccent, fontFamily: font.bold }]}>החבילה שלך</Text> : null}
            </View>
            <View style={{ gap: 4 }}>
              <Text style={{ fontFamily: font.display, fontSize: 30, lineHeight: 36, color: mine ? c.onHero : c.label }}>{p.name}</Text>
              <Text style={[type.subhead as any, { color: mine ? c.heroSub : c.secondaryLabel }]}>{p.line}</Text>
            </View>
            <View style={{ gap: 8 }}>
              {p.includes.map(x => (
                <View key={x} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
                  <View style={{ paddingTop: 3 }}><Icon sf="checkmark" md="check" size={15} color={mine ? c.onHero : c.label} weight="semibold" /></View>
                  <Text style={[type.callout as any, { flex: 1, color: mine ? c.onHero : c.label, writingDirection: "rtl" }]}>{x}</Text>
                </View>
              ))}
            </View>
            {p.without?.length ? (
              <View style={{ gap: 8 }}>
                {p.without.map(x => (
                  <View key={x} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
                    <View style={{ paddingTop: 3 }}><Icon sf="minus" md="remove" size={15} color={mine ? c.heroSub : c.tertiaryLabel} /></View>
                    <Text style={[type.callout as any, { flex: 1, color: mine ? c.heroSub : c.secondaryLabel, writingDirection: "rtl" }]}>{`בלי ${x}`}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            <Text style={[type.footnote as any, { color: mine ? c.heroSub : c.secondaryLabel }]}>{p.when}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={[type.footnote as any, { color: mine ? c.heroSub : c.secondaryLabel }]}>{p.price ? `₪${p.price.toLocaleString("he-IL")}${p.billing ? ` ${p.billing}` : ""}` : "המחיר יפורסם לפני הפתיחה"}</Text>
              {!mine ? (
                <Press label={`לפרטים על ${p.name}`} onPress={() => setDone(`הקישור לחבילת ${p.name} נשלח אליך במייל. התשלום באתר, לא באפליקציה.`)}>
                  <View style={{ borderWidth: 1, borderColor: c.label, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 22 }}>
                    <Text style={[type.headline as any, { color: c.label, fontSize: 15 }]}>לפרטים</Text>
                  </View>
                </Press>
              ) : null}
            </View>
          </View>
        );
      })}
      <Section header="כלול במחיר">
        {covered.map(x => <Row key={x} title={x} />)}
      </Section>
      <Section header="לא כלול">
        {notCovered.map(x => <Row key={x} title={x} />)}
      </Section>
      {proofs.length ? (
        <Section header="מה תלמידים אומרים">
          {proofs.map(x => <Row key={x.text} title={`״${x.text}״`} subtitle={x.who} />)}
        </Section>
      ) : null}
      <Moves />
      <Done text={done} />
      <Note>בכל החבילות כל התוכן פתוח: המסע המלא וכל הקורסים. המעבר בין חבילות נעשה באתר, והגישה נפתחת לבד אחרי התשלום.</Note>
    </Screen>
  );
}

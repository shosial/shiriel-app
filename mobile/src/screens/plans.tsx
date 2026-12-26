// "החבילות" (Shiriel's brief, 24.12.2026): the packages one under the other, the recommended one marked. Every package shows both
// prices, the founders' and the regular one that comes after it, with the total. Then what the founders' price is, what is free
// before joining, and what the price covers. Joining is not open yet, so the button says so and nothing is charged.
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/components/text";
import { Screen } from "@/components/screen";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { Note } from "@/components/form";
import { Section, Row } from "@/components/grouped-list";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { shekel } from "@/data/demo";
import { covered, foundersPlaces, foundersTerms, foundersTotal, free, myPlan, notCovered, paid, plans, proofs, type Plan } from "@/data/plans";

const period = (months: number) => (months === 12 ? "לשנה הראשונה" : months === 6 ? "לחצי השנה הראשונה" : `ל-${months} החודשים הראשונים`);

// both prices in the open: now, the total of the founders' period, and what it costs after it
function Price({ p, dark }: { p: Plan; dark: boolean }) {
  const c = useColors();
  const [main, sub] = dark ? [c.onHero, c.heroSub] : [c.label, c.secondaryLabel];
  return (
    <View style={{ gap: 10 }}>
      <View>
        <Text style={[type.footnote as any, { color: dark ? c.heroAccent : c.accent, fontFamily: font.bold }]}>מחיר מייסדים</Text>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
          <Text style={{ fontFamily: font.display, fontSize: 38, lineHeight: 46, color: main }}>{shekel(p.founders)}</Text>
          <Text style={[type.callout as any, { color: main }]}>לחודש</Text>
        </View>
        <Text style={[type.callout as any, { color: sub, writingDirection: "rtl" }]}>{`${period(p.foundersMonths)}, ובסך הכול ${shekel(foundersTotal(p))}`}</Text>
      </View>
      <View style={{ borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: sub, paddingTop: 10 }}>
        <Text style={[type.headline as any, { color: main, writingDirection: "rtl" }]}>{`אחר כך ${shekel(p.price)} לחודש`}</Text>
        <Text style={[type.callout as any, { color: sub, writingDirection: "rtl" }]}>{`זה המחיר הרגיל, ${shekel(p.price * p.foundersMonths)} ${p.foundersMonths === 12 ? "לשנה" : "לחצי שנה"}`}</Text>
      </View>
    </View>
  );
}

export function Plans() {
  const c = useColors();
  const [asked, setAsked] = useState<string>();
  return (
    <Screen back title="החבילות" subtitle="אותו מסלול מלא בכל החבילות. ההבדל הוא מי לצידך.">
      {plans.map(p => {
        const mine = !!p.recommended; // the black card
        return (
          <View key={p.id} style={mine
            ? { backgroundColor: c.hero, marginHorizontal: 20, borderRadius: 20, borderCurve: "continuous", padding: 20, gap: 14 }
            : { marginHorizontal: 20, padding: 20, gap: 14, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator }}>
            {mine || p.id === myPlan ? <Text style={[type.footnote as any, { color: mine ? c.heroAccent : c.secondaryLabel, fontFamily: font.bold }]}>{mine ? "החבילה המומלצת" : "פתוחה לך בגרסת ההיכרות"}</Text> : null}
            <View style={{ gap: 4 }}>
              <Text style={{ fontFamily: font.display, fontSize: 30, lineHeight: 36, color: mine ? c.onHero : c.label, writingDirection: "rtl", textAlign: "right" }}>{p.name}</Text>
              <Text style={[type.subhead as any, { color: mine ? c.heroSub : c.secondaryLabel }]}>{p.line}</Text>
            </View>
            <Price p={p} dark={mine} />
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
            <Text style={[type.subhead as any, { color: mine ? c.heroSub : c.secondaryLabel, writingDirection: "rtl" }]}>{p.note ?? p.when}</Text>
            <Press label={`להצטרף לחבילת ${p.name}`} onPress={() => setAsked(p.id)}>
              <View style={{ borderRadius: 14, paddingVertical: 14, alignItems: "center", backgroundColor: mine ? c.cta : "transparent", borderWidth: mine ? 0 : 1, borderColor: c.label }}>
                <Text style={[type.headline as any, { color: mine ? c.onCta : c.label }]}>{p.id === "personal" ? "לשיחת היכרות" : "להצטרף במחיר מייסדים"}</Text>
              </View>
            </Press>
            {asked === p.id ? <Text accessibilityLiveRegion="polite" style={[type.callout as any, { color: mine ? c.onHero : c.label, writingDirection: "rtl" }]}>ההצטרפות עוד לא נפתחה, ולא נגבה שום תשלום. כשתיפתח, מכאן ממשיכים.</Text> : null}
          </View>
        );
      })}
      <Section header={`מחיר מייסדים: ${foundersPlaces} מקומות`} footer="אפשר לשלם כל חודש, או לשנה מראש בהנחה. גובה ההנחה יפורסם כשההצטרפות תיפתח.">
        {foundersTerms.map(x => <Row key={x.title} title={x.title} subtitle={x.line} />)}
      </Section>
      <Section header="בחינם, לפני שמצטרפים" footer={paid}>
        {free.map(x => <Row key={x.title} title={x.title} subtitle={x.line} />)}
      </Section>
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
      <Note>המסלול, הכלים והצעדים מובטחים. לקוחות, הכנסה וזמן עד תוצאה תלויים בעבודה ובשוק, ואי אפשר להבטיח אותם. אפשר לעבור חבילה בכל שלב, וכל מה שלמדת נשאר.</Note>
    </Screen>
  );
}

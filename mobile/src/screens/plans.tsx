// "החבילות": the packages side by side, the user's own marked. Names, contents and prices are placeholders
// until Shiriel sets them. Payment happens on the website (Morning), never inside the app.
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/screen";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { Done, Note } from "@/components/form";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { myPlan, plans } from "@/data/plans";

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
              <Text style={{ fontFamily: font.num, fontSize: 12, color: mine ? c.heroSub : c.secondaryLabel }}>{String(i + 1).padStart(2, "0")}</Text>
              {mine ? <Text style={[type.footnote as any, { color: c.accent, fontFamily: font.bold }]}>החבילה שלך</Text> : null}
            </View>
            <View style={{ gap: 4 }}>
              <Text style={{ fontFamily: font.display, fontSize: 30, lineHeight: 36, color: mine ? c.onHero : c.label }}>{p.name}</Text>
              <Text style={[type.subhead as any, { color: mine ? c.heroSub : c.secondaryLabel }]}>{p.line}</Text>
            </View>
            <View style={{ gap: 8 }}>
              {p.includes.map(x => (
                <View key={x} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
                  <View style={{ paddingTop: 3 }}><Icon sf="checkmark" md="check" size={15} color={mine ? c.onHero : c.accent} weight="semibold" /></View>
                  <Text style={[type.callout as any, { flex: 1, color: mine ? c.onHero : c.label, writingDirection: "rtl" }]}>{x}</Text>
                </View>
              ))}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={[type.footnote as any, { color: mine ? c.heroSub : c.secondaryLabel }]}>{p.price}</Text>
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
      <Done text={done} />
      <Note>השמות, התכולה והמחירים עוד לא סופיים. המעבר בין חבילות נעשה באתר, והגישה נפתחת לבד אחרי התשלום.</Note>
    </Screen>
  );
}

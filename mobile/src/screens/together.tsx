// "קהילה ולייבים" (24.12.2026): a taste before upgrading. Someone who starts alone should see that there are people inside:
// what happens in the community, the live schedule, and what a live looks like. Everything here is marked as an example
// until Shiriel's real schedule and real (approved) messages arrive; nothing pretends to be a real student.
import { StyleSheet, View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons, Note } from "@/components/form";
import { LockChip } from "@/components/journey";
import { useColors, lift } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { features, has, planName } from "@/data/plans";
import { lives, talk } from "@/data/together";
import { ltr } from "@/data/format";

export function Together() {
  const c = useColors();
  const router = useRouter();
  const inside = has("community");
  const need = planName(features.community.plan);
  const box = { marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous" as const, borderWidth: 1, borderColor: c.separator, paddingHorizontal: 16, ...lift(c) };
  return (
    <Screen back title="קהילה ולייבים" subtitle="לומדים לבד, אבל לא נשארים לבד.">
      <View style={{ gap: 10 }}>
        <View style={{ paddingHorizontal: 20, gap: 2 }}>
          <Text style={[type.section as any, { color: c.label }]}>לוח הלייבים</Text>
          <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>לייב אחד בשבוע עם שיריאל, בזום. הנושאים כאן הם דוגמה, והלוח המלא יתעדכן.</Text>
        </View>
        <View style={box}>
          {lives.map((l, i) => (
            <View key={l.title} style={{ flexDirection: "row", gap: 14, paddingVertical: 14, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: c.separator }}>
              <View style={{ width: 70 }}>
                <Text style={[type.headline as any, { color: c.label }]}>{l.week}</Text>
                <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{ltr(l.time)}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[type.headline as any, { color: c.label, writingDirection: "rtl" }]}>{l.title}</Text>
                <Text style={[type.subhead as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{l.line}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <View style={{ paddingHorizontal: 20, gap: 2 }}>
          <Text style={[type.section as any, { color: c.label }]}>טעימה מהקהילה</Text>
          <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>דוגמה לשיחה, לא הודעות של תלמידים אמיתיים.</Text>
        </View>
        <View style={{ paddingHorizontal: 20, gap: 8 }}>
          {talk.map((m, i) => (
            <View key={i} style={{ alignSelf: m.reply ? "flex-end" : "flex-start", maxWidth: "88%", backgroundColor: m.reply ? c.soft : c.cell, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, paddingHorizontal: 14, paddingVertical: 10, gap: 3 }}>
              <Text style={[type.footnote as any, { color: c.secondaryLabel, fontFamily: font.bold }]}>{m.who}</Text>
              <Text style={[type.body as any, { color: c.label, writingDirection: "rtl" }]}>{m.text}</Text>
            </View>
          ))}
        </View>
      </View>

      <Section header="מה יש בפנים">
        {(["community", "lives", "mentor", "oneOnOne"] as const).map(f => (
          <Row key={f} title={features[f].title} subtitle={features[f].line} accessory={has(f) ? undefined : <LockChip plan={features[f].plan} />} />
        ))}
      </Section>
      {!inside ? (
        <>
          <Note>{`הקהילה, הלייבים והמנטור נמצאים בחבילת ${need}. כל השיעורים והכלים פתוחים בכל חבילה.`}</Note>
          <Buttons><Button flex title={`מה כלול בחבילת ${need}`} onPress={() => router.push("/plans")} /></Buttons>
        </>
      ) : null}
    </Screen>
  );
}

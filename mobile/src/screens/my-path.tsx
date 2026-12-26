// "המסלול שלי": the goal in the user's own words, then the way to it as a map of ten stations (24.12.2026), what is already
// in hand (portfolio, practice, milestones), the week, and the mentoring program. Lessons are looked for in "ללמוד".
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Progress } from "@/components/progress";
import { Press } from "@/components/press";
import { OwnBusiness } from "@/components/own-business";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { meetingsText, perDayText, outOf, weeksText } from "@/data/format";
import { startLabel, usePath, weeksAt } from "@/data/path";
import { useJourney } from "@/data/mine";
import { meetings } from "@/data/program";
import { JourneyPath } from "./journey-path";
import { Streak } from "./lesson/parts";

// the goal in the user's own words, and what the path is built on; "edit" opens the questions again
function Goal() {
  const c = useColors();
  const router = useRouter();
  const a = usePath();
  const { stepsDone: doneSteps, stepsTotal, inCore } = useJourney();
  return (
    <View style={{ marginHorizontal: 20, gap: 14, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 18 }}>
      <Text style={[type.footnote as any, { color: c.secondaryLabel, fontFamily: font.bold }]}>היעד שלך, במילים שלך</Text>
      <Text style={{ fontFamily: font.display, fontSize: 24, lineHeight: 32, color: c.label, writingDirection: "rtl" }}>״{a.goal}״</Text>
      <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{`${startLabel(a.start)} · ${perDayText(a.minutes)} ביום · זמן הלימוד: בערך ${weeksText(weeksAt(a))}`}</Text>
      <Press role="link" label="לערוך את מה שכתבתי" onPress={() => router.push("/path-setup")} style={{ alignSelf: "flex-start" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Icon sf="pencil" md="edit" size={15} color={c.label} />
          <Text style={[type.subhead as any, { color: c.label, fontFamily: font.bold, textDecorationLine: "underline" }]}>לערוך את מה שכתבתי</Text>
        </View>
      </Press>
      <View style={{ gap: 6 }}>
        <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{`${outOf(doneSteps, stepsTotal)} צעדים${inCore ? " במסלול הליבה" : ""}`}</Text>
        <Progress value={doneSteps / stepsTotal} color={c.accent} />
      </View>
    </View>
  );
}

export function MyPath() {
  const c = useColors();
  const { milestones, assetsReady, assetsTotal } = useJourney();
  const earned = milestones.filter(m => m.date).length;
  return (
    <Screen tab title="המסלול שלי">
      <Goal />
      <View style={{ gap: 16 }}>
        <Text accessibilityRole="header" style={[type.section as any, { color: c.label, paddingHorizontal: 20 }]}>מסלול הליבה, תחנה אחרי תחנה</Text>
        <View style={{ paddingHorizontal: 20, paddingBottom: 6 }}><OwnBusiness /></View>
        <JourneyPath />
      </View>
      <Section header="מה שנשאר ביד">
        <Row title="תיק העבודות שלי" subtitle="מה שמראים לבעל עסק" value={outOf(assetsReady, assetsTotal)} href="/portfolio" />
        <Row title="תרגילי החלטה" subtitle="[תאבחני|תאבחן|מאבחנים] עסק [ותחליטי|ותחליט|ומחליטים] מה עושים מחר" href="/practice" />
        <Row title="ציוני דרך" value={earned ? outOf(earned, milestones.length) : undefined} href="/milestones" />
      </Section>
      <Streak />
      <Section header="תכנית הליווי">
        <Row title={meetingsText(meetings.length)} subtitle="ולכל מפגש, השיעורים שלו" href="/program" />
        <Row title="אתגר סטורי של שבוע" subtitle="משימה אחת קטנה כל יום" href="/story-challenge" />
      </Section>
    </Screen>
  );
}

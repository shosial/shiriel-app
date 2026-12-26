// One Si agent: what it makes, a box for each thing it needs, one button, and the lesson that teaches the same work.
// The agents run on the server, which is not connected yet, so the button says so instead of pretending to answer.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons, Field, Fields } from "@/components/form";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";
import { courseLessons } from "@/content";
import { findSiAgent } from "@/data/si-agents";
import { CampaignCheck } from "./campaign-check";
import { player } from "./lesson/player";

export function SiAgentScreen({ id }: { id: string }) {
  const c = useColors();
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const agent = findSiAgent(id);
  if (!agent) return <Screen back title="הסוכן לא נמצא"><View /></Screen>;
  const lesson = courseLessons.find(l => l.id === agent.lessonId);
  return (
    <Screen back title={agent.title} subtitle={agent.line}>
      {/* this one is a calculation, so it already answers, on the phone */}
      {agent.id === "campaign-check" ? <CampaignCheck /> : <><Fields header="מה הסוכן צריך ממך" footer="אפשר למלא רק חלק, והסוכן ישאל על מה שחסר. ככל שהפרטים מדויקים יותר, צריך פחות סבבים.">
        {agent.bring.map((b, i) => <Field key={b} label={b} placeholder="לכתוב או להדביק כאן" multiline last={i === agent.bring.length - 1} />)}
      </Fields>
      <Buttons><Button flex title="לתת לסוכן לעבוד" onPress={() => setSent(true)} /></Buttons>
      <View style={{ marginHorizontal: 20, backgroundColor: c.soft, borderRadius: 16, borderCurve: "continuous", padding: 16, gap: 4 }}>
        <Text style={[type.headline as any, { color: c.onSoft }]}>{sent ? "הסוכן עוד לא מחובר" : "מה מקבלים"}</Text>
        <Text style={[type.callout as any, { color: c.onSoft, writingDirection: "rtl" }]}>{sent ? `זו גרסת היכרות, ולכן עוד אין תשובה. כשהסוכן יחובר, כאן יופיע: ${agent.output}.` : `${agent.output}.`}</Text>
      </View></>}
      {lesson ? (
        <Section header="השיעור שמלמד את זה" footer="הסוכנים כלולים בכל חבילה, עד המכסה. מה שהסוכן כותב כדאי לבדוק, וההחלטה תמיד שלך.">
          <Row title={lesson.title} subtitle={lesson.course} onPress={() => { player.setForm("video"); router.push(`/lesson/${lesson.id}`); }} />
        </Section>
      ) : null}
    </Screen>
  );
}

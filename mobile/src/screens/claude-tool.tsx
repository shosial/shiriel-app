// One Claude tool: what to prepare, what comes out, the prompt to copy (long press selects it), and the lesson
// that teaches it. The prompt can also be uploaded to Claude as a skill (docs/skills).
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";
import { courseLessons } from "@/content";
import { findClaudeTool } from "@/data/claude-tools";
import { player } from "./lesson/player";

export function ClaudeToolScreen({ id }: { id: string }) {
  const c = useColors();
  const router = useRouter();
  const tool = findClaudeTool(id);
  if (!tool) return <Screen back title="כלי לא נמצא"><View /></Screen>;
  const lesson = courseLessons.find(l => l.id === tool.lessonId);
  return (
    <Screen back title={tool.title} subtitle={tool.line}>
      <Section header="מה מכינים" footer={`מה מקבלים: ${tool.output}`}>
        {tool.bring.map(b => <Row key={b} title={b} />)}
      </Section>
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        <Text style={[type.section as any, { color: c.label, paddingHorizontal: 4 }]}>ההנחיה ל-Claude</Text>
        <View style={{ backgroundColor: c.cell, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 16 }}>
          <Text selectable style={[type.subhead as any, { color: c.label, writingDirection: "rtl" }]}>{tool.prompt}</Text>
        </View>
        <Text style={[type.footnote as any, { color: c.secondaryLabel, paddingHorizontal: 4 }]}>
          לחיצה ארוכה מסמנת את הטקסט להעתקה. מדביקים בשיחה חדשה עם Claude, או בהוראות של פרויקט. מה ש-Claude כותב בודקים במקור, ואת ההחלטה מקבלים אתם.
        </Text>
      </View>
      {lesson ? (
        <Section header="השיעור שמלמד את זה">
          <Row title={lesson.title} subtitle={lesson.course} onPress={() => { player.setForm("video"); router.push(`/lesson/${lesson.id}`); }} />
        </Section>
      ) : null}
    </Screen>
  );
}

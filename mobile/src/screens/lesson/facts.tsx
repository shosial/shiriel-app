// The numbers and the official sources behind a lesson whose facts change with time (opening a business, taxes, pension).
// They are written here with the date they were checked, and not said in the recording, so a new year does not need a new video.
import { Linking, View } from "react-native";
import { Text } from "@/components/text";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import type { LessonFacts } from "@/data/lessons";

export function Facts({ facts }: { facts: LessonFacts }) {
  const c = useColors();
  return (
    <View style={{ marginHorizontal: 20, gap: 14, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 18 }}>
      <View style={{ gap: 4 }}>
        <Text accessibilityRole="header" style={[type.headline as any, { color: c.label, writingDirection: "rtl" }]}>{facts.tools ? "הכלים, והמגבלות שלהם" : facts.rows.length ? "המספרים, נכון ל-2026" : "איפה בודקים"}</Text>
        <Text style={[type.footnote as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{`נבדק ב-${facts.checked.split("-").reverse().join(".")}. ${facts.tools ? "מחירים ומגבלות משתנים, אז [בדקי|בדוק|בודקים] באתר של הכלי לפני שמחליטים." : "מתעדכן בכל ינואר, אז לפני החלטה [בדקי|תבדוק|בודקים] באתר הרשמי."}`}</Text>
      </View>
      {facts.rows.map(r => (
        <View key={r.label} style={{ gap: 2, borderTopWidth: 1, borderTopColor: c.separator, paddingTop: 10 }}>
          <Text style={[type.footnote as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{r.label}</Text>
          <Text selectable style={[type.callout as any, { color: c.label, fontFamily: font.bold, writingDirection: "rtl" }]}>{r.value}</Text>
        </View>
      ))}
      <View style={{ gap: 8, borderTopWidth: 1, borderTopColor: c.separator, paddingTop: 10 }}>
        {facts.sources.map(s => (
          <Text key={s.url} accessibilityRole="link" onPress={() => Linking.openURL(s.url)}
            style={[type.footnote as any, { color: c.label, textDecorationLine: "underline", writingDirection: "rtl" }]}>{s.title}</Text>
        ))}
      </View>
      {facts.tools ? null : <Text style={[type.footnote as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>מידע כללי, לא ייעוץ מס או ייעוץ פנסיוני. את המצב האישי [תבדקי|תבדוק|בודקים] עם רואה חשבון או עם יועץ פנסיוני.</Text>}
    </View>
  );
}

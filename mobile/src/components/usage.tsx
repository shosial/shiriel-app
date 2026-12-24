// The monthly quota of Si's assistant, always in the open, and the short guide shown before the first question.
import { Text, View } from "react-native";
import { Button } from "./form";
import { Progress } from "./progress";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";
import { askWell, usage, useUsage } from "@/data/usage";
import { outOf, questionsText, ltr } from "@/data/format";

function useBox() {
  const c = useColors();
  return { marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous" as const, borderWidth: 1, borderColor: c.separator, padding: 18 };
}

export function UsageMeter() {
  const c = useColors();
  const box = useBox();
  const { used, all, left, near, over, renews } = useUsage();
  const line = over ? `המכסה של החודש נגמרה. היא מתחדשת ב-${ltr(renews)}, והשיעורים והכלים פתוחים כרגיל.`
    : near ? `נשארו ${questionsText(left)} עד ${ltr(renews)}. כדאי לשמור אותן למה שבאמת תקוע.`
    : `המכסה מתחדשת ב-${ltr(renews)}. כשיישאר מעט, תופיע כאן התראה.`;
  return (
    <View style={[box, { gap: 10, borderColor: near ? c.accent : c.separator }]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
        <Text style={[type.headline as any, { color: c.label }]}>השאלות שלך החודש</Text>
        <Text style={[type.headline as any, { color: c.label }]}>{outOf(used, all)}</Text>
      </View>
      <Progress value={used / all} color={c.accent} track={c.fill} />
      <Text accessibilityLiveRegion={near ? "polite" : "none"} style={[type.subhead as any, { color: near ? c.label : c.secondaryLabel, writingDirection: "rtl" }]}>{line}</Text>
    </View>
  );
}

export function AskWell({ first }: { first?: boolean }) {
  const c = useColors();
  const box = useBox();
  return (
    <View style={[box, { gap: 14 }]}>
      <Text accessibilityRole="header" style={[type.section as any, { color: c.label }]}>איך שואלים כדי לקבל תשובה טובה</Text>
      {askWell.map(x => (
        <View key={x.title} style={{ gap: 2 }}>
          <Text style={[type.headline as any, { color: c.label }]}>{x.title}</Text>
          <Text style={[type.callout as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{x.line}</Text>
        </View>
      ))}
      {first ? <Button title="הבנתי, אפשר לשאול" onPress={usage.guided} /> : null}
    </View>
  );
}

// The quota of Si's assistant (today and this month), always in the open, and the short guide shown before the first question.
import { View } from "react-native";
import { Text } from "@/components/text";
import { Button } from "./form";
import { Progress } from "./progress";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";
import { askWell, usage, useUsage } from "@/data/usage";
import { outOf, questionsText, ltr } from "@/data/format";

const leftText = (n: number) => (n === 1 ? `נשארה ${questionsText(1)}` : `נשארו ${questionsText(n)}`);

function useBox() {
  const c = useColors();
  return { marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous" as const, borderWidth: 1, borderColor: c.separator, padding: 18 };
}

export function UsageMeter() {
  const c = useColors();
  const box = useBox();
  const { used, all, left, today, perDay, leftToday, near, nearToday, monthOver, over, renews } = useUsage();
  const line = monthOver ? `המכסה של החודש נגמרה. היא מתחדשת ב-${ltr(renews)}, והשיעורים והכלים פתוחים כרגיל.`
    : over ? "השאלות של היום נגמרו. מחר נפתחות חדשות, ובינתיים השיעורים והכלים פתוחים כרגיל."
    : near ? `עד ${ltr(renews)} ${leftText(left)}. כדאי לשמור למה שבאמת תקוע.`
    : nearToday ? `להיום ${leftText(leftToday)}. מחר נפתחות חדשות.`
    : `כל יום נפתחות ${questionsText(perDay)}, והמכסה החודשית מתחדשת ב-${ltr(renews)}.`;
  const alert = near || nearToday;
  return (
    <View style={[box, { gap: 10, borderColor: alert ? c.accent : c.separator }]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
        <Text style={[type.headline as any, { color: c.label }]}>השאלות שלך היום</Text>
        <Text style={[type.headline as any, { color: c.label }]}>{outOf(today, perDay)}</Text>
      </View>
      <Progress value={today / perDay} color={c.accent} track={c.fill} />
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
        <Text style={[type.callout as any, { color: c.secondaryLabel }]}>החודש</Text>
        <Text style={[type.callout as any, { color: c.secondaryLabel }]}>{outOf(used, all)}</Text>
      </View>
      <Text accessibilityLiveRegion={alert ? "polite" : "none"} style={[type.subhead as any, { color: alert ? c.label : c.secondaryLabel, writingDirection: "rtl" }]}>{line}</Text>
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

import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Progress } from "@/components/progress";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";
import { AskBar } from "./learn";
import { Tools } from "./tools";
import { actions, me, month, shekel, today, waiting } from "@/data/demo";

// The heart of the home screen: one task for today, big and clear, with a single button.
function TodayCard() {
  const c = useColors();
  const [done, setDone] = useState(false);
  return (
    <View style={{ marginHorizontal: 16, backgroundColor: c.accentSoft, borderRadius: 24, borderCurve: "continuous", padding: 20, gap: 10 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={[type.footnote as any, { color: c.onAccentSoft, fontWeight: "600" }]}>המשימה של היום</Text>
        <Text style={[type.footnote as any, { color: c.onAccentSoft, fontVariant: ["tabular-nums"] }]}>{today.minutes} דקות</Text>
      </View>
      <Text style={[type.title2 as any, { color: c.label, textDecorationLine: done ? "line-through" : "none", opacity: done ? 0.5 : 1 }]}>{today.title}</Text>
      <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{done ? "יש! עוד צעד קטן מאחורייך. מחר נמשיך מכאן." : today.why}</Text>
      <Pressable onPress={() => setDone(d => !d)} accessibilityRole="button" accessibilityState={{ checked: done }}
        style={({ pressed }) => ({ marginTop: 6, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: done ? "transparent" : c.tint, borderWidth: done ? 1 : 0, borderColor: c.tertiaryLabel, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 11, opacity: pressed ? 0.8 : 1 })}>
        <Icon sf={done ? "arrow.uturn.backward" : "checkmark"} md={done ? "undo" : "check"} size={16} color={done ? c.label : c.onTint} weight="semibold" />
        <Text style={[type.headline as any, { color: done ? c.label : c.onTint, fontSize: 16 }]}>{done ? "בטלי סימון" : "עשיתי"}</Text>
      </Pressable>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const c = useColors();
  return (
    <View style={{ flexBasis: "30%", flexGrow: 1, gap: 2, paddingVertical: 4 }}>
      <Text selectable style={[type.title2 as any, { color: c.label, fontVariant: ["tabular-nums"], writingDirection: "rtl" }]}>{value}</Text>
      <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{label}</Text>
    </View>
  );
}

export function Overview() {
  const c = useColors();
  return (
    <Screen title={`ערב טוב, ${me.name}`} subtitle={`${process.env.EXPO_OS === "web" ? "" : `ערב טוב, ${me.name}. `}${today.streak} ימים ברצף שאת מתקדמת`}>
      <TodayCard />

      <View style={{ marginHorizontal: 16, backgroundColor: c.cell, borderRadius: 20, borderCurve: "continuous", padding: 18, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>היעד שלך ל-3 חודשים</Text>
          <Text style={[type.footnote as any, { color: c.secondaryLabel, fontVariant: ["tabular-nums"] }]}>{me.goalDone} מתוך {me.goalTotal}</Text>
        </View>
        <Text style={[type.headline as any, { color: c.label }]}>{me.goal}</Text>
        <Progress value={me.goalDone / me.goalTotal} />
      </View>

      <AskBar />

      <Section header="מחכה לך">
        {waiting.map(w => <Row key={w.id} title={w.title} sf={w.sf} md={w.md} href={w.href} />)}
      </Section>

      <Section header={`${month.label} במספרים`}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", padding: 18, rowGap: 16, columnGap: 8 }}>
          <Stat label="לקוחות" value={String(month.clients)} />
          <Stat label="חדשים" value={String(month.newClients)} />
          <Stat label="נשמרו" value={String(month.kept)} />
          <Stat label="לידים חדשים" value={String(month.newLeads)} />
          <Stat label="הכנסה" value={shekel(month.income)} />
          <Stat label="מתוך הצפוי" value={`${Math.round((month.income / month.expected) * 100)}%`} />
        </View>
      </Section>

      <Section header="עוד דברים לשבוע הזה">
        {actions.filter(a => a.id !== today.actionId).map(a => (
          <Row key={a.id} title={a.text}
            accessory={<Icon sf={a.done ? "checkmark.circle.fill" : "circle"} md={a.done ? "check_circle" : "radio_button_unchecked"} size={22} color={a.done ? c.green : c.tertiaryLabel} />} />
        ))}
      </Section>

      <Tools />
    </Screen>
  );
}

// "העסק שלי": the business side in one tab. The month in big numerals, then the four areas as a ruled index
// (leads and clients, sales calls, my content, my money), then every other tool.
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { calls, content, leads, shekel } from "@/data/demo";
import { goal, income } from "@/data/journey";
import { Tools } from "./tools";

function Big({ value, label }: { value: string; label: string }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: font.numLight, fontSize: 28, lineHeight: 34, color: c.label, writingDirection: "ltr", textAlign: "right" }}>{value}</Text>
      <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{label}</Text>
    </View>
  );
}

export function Business() {
  const c = useColors();
  const router = useRouter();
  const now = income[income.length - 1];
  const open = leads.filter(l => !["closed", "lost"].includes(l.status)).length;
  const areas = [
    { title: "לידים ולקוחות", line: `${open} בתהליך · ${leads.filter(l => l.status === "closed").length} לקוחות`, href: "/leads" as const },
    { title: "שיחות מכירה", line: `${calls.filter(x => x.status === "waiting").length} מחכה לניתוח`, href: "/calls" as const },
    { title: "התוכן שלי", line: `${content.filter(x => x.stage !== "live").length} בעבודה · סטודיו תוכן`, href: "/content" as const },
    { title: "הכסף שלי", line: `${shekel(now.total)} מתוך ${shekel(goal.monthly)}`, href: "/money" as const },
  ];
  return (
    <Screen tab title="העסק שלי" subtitle={`${now.month}, עד עכשיו`}>
      <View style={{ flexDirection: "row", gap: 16, paddingHorizontal: 20 }}>
        <View style={{ flex: 1.6 }}><Big value={shekel(now.total)} label="הכנסה" /></View>
        <Big value={String(leads.filter(l => l.status === "closed").length)} label="לקוחות" />
        <Big value={String(open)} label="לידים פתוחים" />
      </View>
      <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, paddingHorizontal: 16 }}>
        {areas.map((a, i) => (
          <Press key={a.title} role="link" label={a.title} onPress={() => router.push(a.href)}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 18, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: c.separator }}>
              <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: font.numLight, fontSize: 22, color: c.tertiaryLabel, width: 30 }}>{String(i + 1).padStart(2, "0")}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontFamily: font.display, fontSize: 23, lineHeight: 28, color: c.label }}>{a.title}</Text>
                <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{a.line}</Text>
              </View>
              <Icon sf="chevron.forward" md="chevron_left" size={14} color={c.tertiaryLabel} weight="semibold" />
            </View>
          </Press>
        ))}
      </View>
      <Tools withMoney={false} />
    </Screen>
  );
}

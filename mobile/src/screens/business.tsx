// "הלקוחות שלי": the business side in one tab. The month in big numerals, then the four areas as a ruled index
// (leads and clients, sales calls, my content, my money), then every other tool.
import { StyleSheet, View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { Empty } from "@/components/empty";
import { calls, content, shekel } from "@/data/demo";
import { useLeads, useMoney } from "@/data/mine";
import { useUser } from "@/data/user";
import { Tools } from "./tools";
import { clientsText } from "@/data/format";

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
  const { sample } = useUser();
  const { now, goal } = useMoney();
  const leads = useLeads();
  const clients = leads.filter(l => l.status === "closed").length;
  const fresh = !leads.length && !now.total;
  const open = leads.filter(l => !["closed", "lost"].includes(l.status)).length;
  const areas = [
    { title: "לידים ולקוחות", line: leads.length ? `${open} בתהליך · ${clientsText(clients)}` : "[התחילי|התחל|מתחילים] מעסק אחד", href: "/leads" as const },
    { title: "שיחות מכירה", line: sample ? `שיחה אחת מחכה לניתוח מתוך ${calls.length}` : "[העלי|העלה|מעלים] הקלטה, מקבלים ניתוח", href: "/calls" as const },
    { title: "התוכן שלי", line: sample ? `${content.filter(x => x.stage !== "live").length} בעבודה · סטודיו תוכן` : "מרעיון אחד לפוסט, סטורי ותסריט", href: "/content" as const },
    { title: "הכסף שלי", line: now.total ? (goal ? `${shekel(now.total)} מתוך ${shekel(goal)}` : shekel(now.total)) : "כאן תופיע ההכנסה הראשונה", href: "/money" as const },
  ];
  return (
    <Screen tab title="הלקוחות שלי" subtitle={fresh ? undefined : `${now.month}, עד עכשיו`}>
      {fresh ? <Empty sf="briefcase" md="work" title="הכול מתחיל מעסק אחד" line="כאן [את עוקבת|אתה עוקב|עוקבים] אחרי עסקים שפנית אליהם, [ומלווה|ומלווים] את מי שהפך ללקוח. הצעד הראשון: [תרשמי|תרשום|לרשום] עסק אחד שאפשר לפנות אליו השבוע." action="להוסיף את העסק הראשון" href="/leads" lessonId="acquisition-2" /> : <View style={{ flexDirection: "row", gap: 16, paddingHorizontal: 20 }}>
        <View style={{ flex: 1.6 }}><Big value={shekel(now.total)} label="הכנסה" /></View>
        <Big value={String(clients)} label="לקוחות" />
        <Big value={String(open)} label="לידים פתוחים" />
      </View>}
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
      <Tools />
    </Screen>
  );
}

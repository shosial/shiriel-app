// One guide or checklist (src/content/guides): an intro, then each section on a white card. Checklist sections
// have a box on every line; ticks stay while the screen is open (saving them per user comes with the server).
import { useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { Screen } from "@/components/screen";
import { Section as Group, Row } from "@/components/grouped-list";
import { Icon } from "@/components/icon";
import { Story } from "@/components/story";
import { findGuide, type GuideSection } from "@/content/guides";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";

export function GuideScreen({ id }: { id: string }) {
  const c = useColors();
  const g = findGuide(id);
  const [done, setDone] = useState<Record<string, boolean>>({});
  if (!g) return <Screen back title="לא נמצא"><Text style={[type.body as any, { color: c.label, paddingHorizontal: 20 }]}>המדריך הזה לא קיים.</Text></Screen>;
  const total = g.sections.reduce((n, s) => n + (s.check ? s.items.length : 0), 0);
  const ticked = Object.values(done).filter(Boolean).length;
  return (
    <Screen back title={g.title} subtitle={`${g.kind === "checklist" ? "צ׳ק ליסט" : "מדריך"} · ${g.minutes} דק׳ · ${g.level}`}>
      <Text style={[type.body as any, { color: c.label, paddingHorizontal: 20, writingDirection: "rtl" }]}>{g.intro}</Text>
      {g.open ? <Group><Row title={g.open.title} subtitle={g.open.line} sf="text.bubble" md="chat" href={g.open.href as any} /></Group> : null}
      {total ? (
        <Text style={{ fontFamily: font.bold, fontSize: 15, color: c.accent, paddingHorizontal: 20, marginTop: -12 }}>{ticked} מתוך {total} סומנו</Text>
      ) : null}
      {g.sections.map((s, si) => <Section key={si} s={s} si={si} done={done} toggle={k => setDone(d => ({ ...d, [k]: !d[k] }))} />)}
      <Story guide={g.title} />
      {g.sources.length ? (
        <View style={{ paddingHorizontal: 20, gap: 6 }}>
          <Text style={[type.footnote as any, { color: c.secondaryLabel, fontFamily: font.bold }]}>מקורות · עודכן {g.updated.split("-").reverse().join(".")}</Text>
          {g.sources.map(src => (
            <Text key={src.url} accessibilityRole="link" onPress={() => Linking.openURL(src.url)}
              style={[type.footnote as any, { color: c.secondaryLabel, textDecorationLine: "underline" }]}>{src.title}</Text>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

function Section({ s, si, done, toggle }: { s: GuideSection; si: number; done: Record<string, boolean>; toggle: (k: string) => void }) {
  const c = useColors();
  return (
    <View style={{ paddingHorizontal: 20, gap: 10 }}>
      <Text accessibilityRole="header" style={[type.section as any, { color: c.label, paddingHorizontal: 4 }]}>{s.title}</Text>
      {s.intro ? <Text style={[type.subhead as any, { color: c.secondaryLabel, paddingHorizontal: 4 }]}>{s.intro}</Text> : null}
      <View style={{ backgroundColor: c.cell, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, paddingHorizontal: 16, paddingVertical: 4 }}>
        {s.items.map((item, i) => {
          const k = `${si}.${i}`;
          const on = !!done[k];
          const line = (
            <View style={{ flexDirection: "row", gap: 12, paddingVertical: 11, alignItems: "flex-start", borderTopWidth: i ? 1 : 0, borderTopColor: c.separator }}>
              {s.check
                ? <Icon sf={on ? "checkmark.circle.fill" : "circle"} md={on ? "check_circle" : "radio_button_unchecked"} size={22} color={on ? c.accent : c.tertiaryLabel} />
                : <Text style={{ fontFamily: font.bold, fontSize: 15, lineHeight: 23, color: c.secondaryLabel, minWidth: 18 }}>{i + 1}</Text>}
              <Text style={[type.body as any, { flex: 1, color: on ? c.secondaryLabel : c.label, writingDirection: "rtl" }]}>{item}</Text>
            </View>
          );
          return s.check
            ? <Pressable key={k} onPress={() => toggle(k)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>{line}</Pressable>
            : <View key={k}>{line}</View>;
        })}
      </View>
      {s.tip ? (
        <View style={{ backgroundColor: c.soft, borderRadius: 14, padding: 14 }}>
          <Text style={[type.subhead as any, { color: c.onSoft, writingDirection: "rtl" }]}><Text style={{ fontFamily: font.bold }}>טיפ: </Text>{s.tip}</Text>
        </View>
      ) : null}
    </View>
  );
}

// The assistant: answers ONLY from Shiriel's own material (courses, guides, her method), and shows where
// the answer comes from. With no material on the question it says so and passes the question to Shiriel.
// Demo: one sample exchange, and the "no material" answer for anything typed.
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { Press } from "@/components/press";
import { sampleQA } from "@/data/demo";

function Bubble({ mine, text, source }: { mine?: boolean; text: string; source?: string }) {
  const c = useColors();
  return (
    <View style={{ alignSelf: mine ? "flex-start" : "flex-end", maxWidth: "82%", backgroundColor: mine ? c.tint : c.cell, borderRadius: 10, borderCurve: "continuous", paddingHorizontal: 14, paddingVertical: 10, gap: 8, boxShadow: mine ? undefined : c.shadow }}>
      <Text selectable style={[type.body as any, { color: mine ? c.onTint : c.label, writingDirection: "rtl" }]}>{text}</Text>
      {source ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, borderTopWidth: 1, borderTopColor: c.separator, paddingTop: 8 }}>
          <Icon sf="book" md="menu_book" size={14} color={c.accent} />
          <Text style={[type.footnote as any, { color: c.accent }]}>{source}</Text>
        </View>
      ) : null}
    </View>
  );
}

const starters = [
  "לקוחה אמרה שהיא צריכה לחשוב על זה. מה עונים?",
  "לכתוב הודעה ראשונה לסטודיו פילאטיס",
  "כמה לגבות על 12 פוסטים בחודש?",
  "מה הצעד הבא שלי במסלול?",
];

export function Ask() {
  const c = useColors();
  const [msgs, setMsgs] = useState<{ mine: boolean; text: string; source?: string }[]>([]);
  const [draft, setDraft] = useState("");
  const [wa, setWa] = useState(false);
  const ask = (text: string) => {
    const known = text === sampleQA.q || text === starters[0];
    setMsgs(m => [...m, { mine: true, text }, known
      ? { mine: false, text: sampleQA.a, source: sampleQA.source }
      : { mine: false, text: "על זה עוד אין לי חומר מהקורס, אז אני לא רוצה לנחש. העברתי את השאלה לשיריאל, והיא תענה כאן (ראשון עד חמישי, 9:00 עד 19:00)." }]);
  };
  const send = () => { if (draft.trim()) { ask(draft.trim()); setDraft(""); } };
  return (
    <Screen tab title="העוזר" subtitle="עונה רק מתוך החומרים של שיריאל, ומראה מאיפה.">
      <View style={{ backgroundColor: c.hero, marginHorizontal: 20, borderRadius: 20, borderCurve: "continuous", padding: 20, gap: 12 }}>
        <Text style={[type.footnote as any, { color: c.accent, fontFamily: font.bold }]}>העוזר האישי שלך</Text>
        <Text style={{ fontFamily: font.display, fontSize: 24, lineHeight: 30, color: c.onHero }}>גם בוואטסאפ, בכל שעה</Text>
        <Text style={[type.subhead as any, { color: c.heroSub }]}>מזכיר את הצעד הבא, עונה על שאלות ומעביר לשיריאל מה שצריך אותה.</Text>
        <Press label="לפתוח בוואטסאפ" onPress={() => setWa(true)} style={{ alignSelf: "flex-start", marginTop: 4 }}>
          <View style={{ backgroundColor: c.onHero, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 22, flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon sf="message" md="chat" size={17} color={c.hero} />
            <Text style={[type.headline as any, { color: c.hero }]}>{wa ? "נפתח בוואטסאפ" : "לפתוח בוואטסאפ"}</Text>
          </View>
        </Press>
      </View>
      {!msgs.length ? (
        <View style={{ paddingHorizontal: 20, gap: 10 }}>
          <Text style={[type.section as any, { color: c.label }]}>אפשר להתחיל מכאן</Text>
          <View style={{ backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, paddingHorizontal: 16 }}>
            {starters.map((t, i) => (
              <Pressable key={t} onPress={() => ask(t)} accessibilityRole="button"
                style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 15, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: c.separator, opacity: pressed ? 0.55 : 1 })}>
                <Text style={{ fontFamily: font.numLight, fontSize: 17, color: c.tertiaryLabel, width: 22 }}>{String(i + 1).padStart(2, "0")}</Text>
                <Text style={[type.body as any, { flex: 1, color: c.label }]}>{t}</Text>
                <Icon sf="arrow.left" md="arrow_back" size={16} color={c.secondaryLabel} />
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <View style={{ paddingHorizontal: 20, gap: 10 }}>
          {msgs.map((m, i) => <Bubble key={i} mine={m.mine} text={m.text} source={m.source} />)}
        </View>
      )}
      <View style={{ marginHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, paddingVertical: 6, paddingHorizontal: 14 }}>
        <TextInput value={draft} onChangeText={setDraft} onSubmitEditing={send} placeholder="לכתוב שאלה" placeholderTextColor={c.tertiaryLabel}
          style={{ flex: 1, fontSize: 17, fontFamily: font.regular, color: c.label, textAlign: "right", paddingVertical: 6 }} accessibilityLabel="שאלה לעוזר" />
        <Pressable onPress={send} accessibilityRole="button" accessibilityLabel="שליחה"
          style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: c.tint, alignItems: "center", justifyContent: "center" }}>
          <Icon sf="arrow.up" md="arrow_upward" size={18} color={c.onTint} weight="bold" />
        </Pressable>
      </View>
    </Screen>
  );
}

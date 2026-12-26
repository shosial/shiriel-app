// The assistant: answers ONLY from Shiriel's own material (courses, guides, her method), and shows where
// the answer comes from. With no material on the question it says so. In the advanced package and up it
// passes the question to a human mentor (who answers in the app, with a notification); in base it doesn't.
// Demo: one sample exchange, and the "no material" answer for anything typed.
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text, TextInput } from "@/components/text";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { Press } from "@/components/press";
import { sampleQA } from "@/data/demo";
import { features, has, planName } from "@/data/plans";
import { LockChip } from "@/components/journey";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Section, Row } from "@/components/grouped-list";
import { siAgents } from "@/data/si-agents";
import { AskWell, UsageMeter } from "@/components/usage";
import { usage, useUsage } from "@/data/usage";

function Bubble({ mine, text, source }: { mine?: boolean; text: string; source?: string }) {
  const c = useColors();
  return (
    <View style={{ alignSelf: mine ? "flex-start" : "flex-end", maxWidth: "82%", backgroundColor: mine ? c.tint : c.cell, borderRadius: 10, borderCurve: "continuous", paddingHorizontal: 14, paddingVertical: 10, gap: 8, boxShadow: mine ? undefined : c.shadow }}>
      <Text selectable style={[type.body as any, { color: mine ? c.onTint : c.label, writingDirection: "rtl" }]}>{text}</Text>
      {source ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, borderTopWidth: 1, borderTopColor: c.separator, paddingTop: 8 }}>
          <Icon sf="book" md="menu_book" size={14} color={c.secondaryLabel} />
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{source}</Text>
        </View>
      ) : null}
    </View>
  );
}

const starters = [
  "לקוח אמר שהוא צריך לחשוב על זה. מה עונים?",
  "לכתוב הודעה ראשונה לסטודיו פילאטיס",
  "כמה לגבות על 12 פוסטים בחודש?",
  "מה הצעד הבא שלי במסלול?",
];

export function Ask() {
  const c = useColors();
  const [msgs, setMsgs] = useState<{ mine: boolean; text: string; source?: string }[]>([]);
  const [draft, setDraft] = useState("");
  const [wa, setWa] = useState(false);
  const router = useRouter();
  // opened from "עזרה" on another screen: the name of that screen
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { over, guided } = useUsage();
  const [how, setHow] = useState(false);
  const ask = (text: string) => {
    if (over) return;
    const known = text === sampleQA.q || text === starters[0];
    // only a real answer is counted: "no material" never takes a question from the quota (Shiriel, 24.12.2026)
    if (known) usage.count();
    setMsgs(m => [...m, { mine: true, text }, known
      ? { mine: false, text: sampleQA.a, source: sampleQA.source }
      : { mine: false, text: has("mentor")
        ? "על זה עוד אין לי חומר מהקורס, אז אני לא רוצה לנחש. העברתי את השאלה למנטור, והתשובה תגיע לכאן עם התראה (ראשון עד חמישי, 9:00 עד 19:00). השאלה הזאת לא ירדה מהמכסה."
        : `על זה עוד אין לי חומר מהקורס, אז אני לא רוצה לנחש. אפשר לחפש ב״ללמוד״, ובחבילת ${planName(features.mentor.plan)} אפשר לשאול גם מנטור אנושי. השאלה הזאת לא ירדה מהמכסה.` }]);
  };
  const send = () => { if (draft.trim() && !over) { ask(draft.trim()); setDraft(""); } };
  return (
    <Screen tab title="לשאול" subtitle={from ? `השאלה היא על המסך ״${from}״` : "העוזר של Si עונה רק מהחומרים של שיריאל, ומראה מאיפה."}>
      <View style={{ backgroundColor: c.hero, marginHorizontal: 20, borderRadius: 20, borderCurve: "continuous", padding: 20, gap: 12 }}>
        <Text style={[type.footnote as any, { color: c.heroSub, fontFamily: font.bold }]}>העוזר של Si</Text>
        <Text style={{ fontFamily: font.display, fontSize: 24, lineHeight: 30, color: c.onHero }}>גם בוואטסאפ, בכל שעה</Text>
        <Text style={[type.subhead as any, { color: c.heroSub }]}>מזכיר את הצעד הבא ועונה על שאלות מתוך החומרים. בכל החבילות, עד המכסה שמופיעה למטה.</Text>
        <Press label="לפתוח בוואטסאפ" onPress={() => setWa(true)} style={{ alignSelf: "flex-start", marginTop: 4 }}>
          <View style={{ backgroundColor: c.onHero, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 22, flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon sf="message" md="chat" size={17} color={c.hero} />
            <Text style={[type.headline as any, { color: c.hero }]}>{wa ? "נפתח בוואטסאפ" : "לפתוח בוואטסאפ"}</Text>
          </View>
        </Press>
      </View>
      {guided ? null : <AskWell first />}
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
      <UsageMeter />
      {guided ? (
        <Press label="איך לשאול טוב" onPress={() => setHow(!how)} style={{ alignSelf: "flex-start", paddingHorizontal: 20 }}>
          <Text style={[type.callout as any, { color: c.label, textDecorationLine: "underline", paddingVertical: 4 }]}>{how ? "לסגור את ההסבר" : "איך לשאול טוב, ולצרוך פחות"}</Text>
        </Press>
      ) : null}
      {guided && how ? <AskWell /> : null}
      <Section header="סוכני Si" footer="העוזר והסוכנים כלולים בכל חבילה, עד המכסה. לא צריך חשבון או מנוי בכלי אחר.">
        <Row title="לבנות אסטרטגיה" subtitle="שמונה שאלות על העסק שלך, והבחירה בכיוון שלך" href="/strategy" />
        {siAgents.map(t => <Row key={t.id} title={t.title} subtitle={t.line} href={`/tool/${t.id}`} />)}
      </Section>
      <Section header="אנשים">
        <Row title="קהילה ולייבים" subtitle="מי עוד בדרך, ומתי נפגשים" href="/together" />
      </Section>
      {/* a human mentor: advanced package and up. In base, a quiet locked row that opens the packages */}
      <Press label={features.mentor.title} onPress={() => (has("mentor") ? setDraft("") : router.push("/together"))}
        style={{ marginHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator }}>
        <Icon sf="person.2" md="group" size={20} color={c.label} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[type.body as any, { color: c.label }]}>{features.mentor.title}</Text>
          <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{features.mentor.line}</Text>
        </View>
        {has("mentor") ? null : <LockChip plan={features.mentor.plan} />}
      </Press>
    </Screen>
  );
}

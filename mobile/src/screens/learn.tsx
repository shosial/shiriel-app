// Learning portal + AI: courses, ready-made AI agents, and an assistant she can ask anything.
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Progress } from "@/components/progress";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";
import { agents, courses } from "@/data/demo";
import { Press } from "@/components/press";
import { font } from "@/theme/type";
import { lessons, fmt } from "@/data/lessons";
import { player, position, total, usePlayer } from "./lesson/player";
import { Streak } from "./lesson/parts";

// "ממשיכים ללמוד": the lesson in progress, with the place it stopped and the three forms to continue in
function ContinueCard() {
  const c = useColors();
  const router = useRouter();
  const s = usePlayer();
  const l = lessons.find(x => x.id === s.lessonId) ?? lessons[0];
  const at = position(l, "video", s);
  const forms = [
    { key: "video" as const, label: "סרטון", sf: "play.rectangle", md: "smart_display" },
    { key: "audio" as const, label: "שמע", sf: "headphones", md: "headphones" },
    { key: "quiz" as const, label: "חידון", sf: "checklist", md: "quiz" },
  ];
  return (
    <View style={{ marginHorizontal: 16, backgroundColor: c.hero, borderRadius: 24, borderCurve: "continuous", padding: 22, gap: 14 }}>
      <Text style={[type.footnote as any, { color: c.accent, fontFamily: font.bold }]}>ממשיכים ללמוד</Text>
      <View style={{ gap: 4 }}>
        <Text style={{ fontFamily: font.bold, fontSize: 24, lineHeight: 31, color: c.onHero, writingDirection: "rtl" }}>{l.title}</Text>
        <Text style={[type.subhead as any, { color: c.onHero, opacity: 0.6 }]}>{l.course} · שיעור {l.number} · עצרתם בפרק {s.chapter + 1}, {fmt(at)}</Text>
      </View>
      <Progress value={at / total(l, "video")} color={c.accent} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        {forms.map(f => (
          <Press key={f.key} style={{ flex: 1 }} label={f.label} onPress={() => { player.setForm(f.key); router.push(`/lesson/${l.id}`); }}>
            <View style={{ alignItems: "center", gap: 4, paddingVertical: 12, borderRadius: 16, borderCurve: "continuous", backgroundColor: c.cell }}>
              <Icon sf={f.sf} md={f.md} size={22} color={c.label} />
              <Text style={{ fontFamily: font.medium, fontSize: 14, color: c.label }}>{f.label}</Text>
            </View>
          </Press>
        ))}
      </View>
    </View>
  );
}

export function AskBar() {
  const c = useColors();
  const router = useRouter();
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push("/ask")} style={({ pressed }) => ({ marginHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: c.cell, opacity: pressed ? 0.7 : 1, borderRadius: 18, borderCurve: "continuous", paddingHorizontal: 14, paddingVertical: 12 })}>
        <Icon sf="text.bubble" md="chat_bubble" size={20} color={c.label} />
        <Text style={[type.body as any, { color: c.label, flex: 1 }]}>שאלי את העוזרת שלך…</Text>
    </Pressable>
  );
}

export function Learn() {
  const c = useColors();
  return (
    <Screen title="למידה">
      <AskBar />
      <ContinueCard />
      <Streak />
      <Section header="בדרך" footer="השיעורים ברצף, בשמע, עם כפתורים גדולים. ממשיכים מאיפה שעצרתם.">
        <Row title="מצב נסיעה" subtitle={`${lessons.length} שיעורים ברצף, ${Math.round(lessons.reduce((m, x) => m + total(x, "audio"), 0) / 60)} דק'`} sf="car" md="directions_car" href="/drive" />
      </Section>
      <Section header="הקורסים שלי">
        {courses.map(k => (
          <Row key={k.id} title={k.title} subtitle={k.done ? `${k.done} מתוך ${k.lessons} שיעורים` : `${k.lessons} שיעורים`} {...(k.id === "k1" ? { href: `/lesson/${lessons[0].id}` as const } : { onPress: () => {} })}
            accessory={<View style={{ width: 56 }}><Progress value={k.done / k.lessons} color={c.accent} /></View>} />
        ))}
      </Section>
      <Section header="סוכני AI" footer="כל סוכן עושה עבודה אחת, לפי השיטה שלמדת בקורס. העוזרת עונה רק מתוך החומרים של הקורס.">
        {agents.map(g => <Row key={g.id} title={g.title} subtitle={g.subtitle} sf={g.sf} md={g.md} tone="sand" onPress={() => {}} />)}
      </Section>
    </Screen>
  );
}

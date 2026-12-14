// "המסע": the journey tab (14.12.2026, was "למידה"). Where you are (stage, milestones, lessons), the lesson to
// continue, the path of stages, the streak, and below it the library: drive mode, courses, AI agents.
// Courses outside the user's package show a lock and open the packages screen.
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
import { JourneyPath } from "./journey-path";
import { LockChip } from "@/components/journey";
import { currentStageIndex, milestones, stageProgress, stages } from "@/data/journey";
import { opens } from "@/data/plans";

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
        <Text style={{ fontFamily: font.display, fontSize: 26, lineHeight: 32, color: c.onHero, writingDirection: "rtl" }}>{l.title}</Text>
        <Text style={[type.subhead as any, { color: c.onHero, opacity: 0.6 }]}>{l.course} · שיעור {l.number} · עצרתם בפרק {s.chapter + 1}, {fmt(at)}</Text>
      </View>
      <Progress value={at / total(l, "video")} color={c.accent} track={c.heroSub} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        {forms.map(f => (
          <Press key={f.key} style={{ flex: 1 }} label={f.label} onPress={() => { player.setForm(f.key); router.push(`/lesson/${l.id}`); }}>
            <View style={{ alignItems: "center", gap: 4, paddingVertical: 12, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, borderColor: c.heroSub }}>
              <Icon sf={f.sf} md={f.md} size={22} color={c.onHero} />
              <Text style={{ fontFamily: font.medium, fontSize: 14, color: c.onHero }}>{f.label}</Text>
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
        <Text style={[type.body as any, { color: c.label, flex: 1 }]}>לשאול את העוזרת…</Text>
    </Pressable>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const c = useColors();
  return (
    <View style={{ gap: 2 }}>
      <Text style={{ fontFamily: font.numLight, fontSize: 38, lineHeight: 42, color: c.label }}>{value}</Text>
      <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{label}</Text>
    </View>
  );
}

export function Learn() {
  const c = useColors();
  const router = useRouter();
  const s = stages[currentStageIndex];
  const lessonsDone = courses.reduce((m, k) => m + k.done, 0);
  return (
    <Screen title="המסע">
      <View style={{ flexDirection: "row", gap: 28, paddingHorizontal: 20 }}>
        <Stat value={`${Math.round(stageProgress(s) * 100)}%`} label={`משלב ${currentStageIndex + 1}`} />
        <Press role="link" label="ציוני דרך" onPress={() => router.push("/milestones")}>
          <Stat value={String(milestones.filter(m => m.date).length)} label="ציוני דרך" />
        </Press>
        <Stat value={String(lessonsDone)} label="שיעורים" />
      </View>
      <ContinueCard />
      <View style={{ gap: 14 }}>
        <Text style={[type.section as any, { color: c.label, paddingHorizontal: 20 }]}>השלבים</Text>
        <JourneyPath />
      </View>
      <Streak />
      <AskBar />
      <Section header="בדרך" footer="השיעורים ברצף, בשמע, עם כפתורים גדולים. ממשיכים מאיפה שעצרתם.">
        <Row title="מצב נסיעה" subtitle={`${lessons.length} שיעורים ברצף, ${Math.round(lessons.reduce((m, x) => m + total(x, "audio"), 0) / 60)} דק'`} sf="car" md="directions_car" href="/drive" />
      </Section>
      <Section header="הספרייה">
        {courses.map(k => {
          const allowed = opens(k.plan);
          return (
            <Row key={k.id} title={k.title} subtitle={k.done ? `${k.done} מתוך ${k.lessons} שיעורים` : `${k.lessons} שיעורים`}
              {...(!allowed ? { href: "/plans" as const } : k.id === "k1" ? { href: `/lesson/${lessons[0].id}` as const } : { onPress: () => {} })}
              accessory={allowed ? <View style={{ width: 56 }}><Progress value={k.done / k.lessons} color={c.accent} /></View> : <LockChip plan={k.plan} />} />
          );
        })}
      </Section>
      <Section header="סוכני AI" footer="כל סוכן עושה עבודה אחת, לפי השיטה שלמדתם בקורס. העוזרת עונה רק מתוך החומרים של הקורס.">
        {agents.map(g => <Row key={g.id} title={g.title} subtitle={g.subtitle} sf={g.sf} md={g.md} tone="sand" onPress={() => {}} />)}
      </Section>
    </Screen>
  );
}

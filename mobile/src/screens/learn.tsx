// "המסלול שלי": the personal path tab (14.12.2026). The goal in the user's own words (editable), the next step and
// the steps done, the lesson to continue, the chapters of the path (stages), the streak, drive mode and AI agents.
// Tabs: the path, in progress, saved, done. The whole library is its own tab.
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Progress } from "@/components/progress";
import { Icon } from "@/components/icon";
import { useColors, heroFill } from "@/theme/colors";
import { type } from "@/theme/type";
import { agents, courses } from "@/data/demo";
import { Press } from "@/components/press";
import { font } from "@/theme/type";
import { audioLessons, lessons, fmt } from "@/data/lessons";
import { player, position, total, usePlayer } from "./lesson/player";
import { Streak } from "./lesson/parts";
import { useState } from "react";
import { Segmented } from "@/components/segmented";
import { ItemRow } from "@/components/item-row";
import { items } from "@/data/library";
import { usePath, weeksAt } from "@/data/path";
import { JourneyPath } from "./journey-path";
import { LockChip } from "@/components/journey";
import { currentStageIndex, milestones, stageProgress, stages } from "@/data/journey";
import { opens } from "@/data/plans";
import { meetings } from "@/data/program";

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
    <View style={{ ...heroFill(c), marginHorizontal: 20, borderRadius: 20, borderCurve: "continuous", padding: 20, gap: 16 }}>
      <Text style={[type.footnote as any, { color: c.accent, fontFamily: font.bold }]}>ממשיכים ללמוד</Text>
      <View style={{ gap: 4 }}>
        <Text style={{ fontFamily: font.display, fontSize: 26, lineHeight: 32, color: c.onHero, writingDirection: "rtl" }}>{l.title}</Text>
        <Text style={[type.subhead as any, { color: c.onHero, opacity: 0.6 }]}>{l.course} · שיעור {l.number} · עצרתם בפרק {s.chapter + 1}, {fmt(at)}</Text>
      </View>
      <Progress value={at / total(l, "video")} color={c.accent} track={c.heroSub} />
      <View style={{ flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.heroSub }}>
        {forms.map((f, i) => (
          <Press key={f.key} style={{ flex: 1 }} label={f.label} onPress={() => { player.setForm(f.key); router.push(`/lesson/${l.id}`); }}>
            <View style={{ alignItems: "center", gap: 4, paddingTop: 14, borderStartWidth: i ? StyleSheet.hairlineWidth : 0, borderStartColor: c.heroSub }}>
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
    <Pressable accessibilityRole="link" onPress={() => router.navigate("/ask")} style={({ pressed }) => ({ marginHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 10, opacity: pressed ? 0.6 : 1, backgroundColor: c.soft, borderRadius: 18, paddingVertical: 15, paddingHorizontal: 16 })}>
        <Icon sf="text.bubble" md="chat_bubble" size={20} color={c.label} />
        <Text style={[type.body as any, { color: c.label, flex: 1 }]}>לשאול את העוזרת…</Text>
    </Pressable>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const c = useColors();
  return (
    <View style={{ gap: 2 }}>
      <Text style={{ fontFamily: font.numLight, fontSize: 30, lineHeight: 36, color: c.label }}>{value}</Text>
      <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{label}</Text>
    </View>
  );
}

// the goal in the user's own words, and what the path is built on; "edit" opens the questions again
function Goal() {
  const c = useColors();
  const router = useRouter();
  const a = usePath();
  const all = stages.flatMap(x => x.steps);
  const doneSteps = all.filter(x => x.done).length;
  const next = stages[currentStageIndex].steps.find(x => !x.done);
  return (
    <View style={{ marginHorizontal: 20, gap: 14, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 18 }}>
      <Text style={[type.footnote as any, { color: c.accent, fontFamily: font.bold }]}>היעד שלך, במילים שלך</Text>
      <Text style={{ fontFamily: font.display, fontSize: 24, lineHeight: 32, color: c.label, writingDirection: "rtl" }}>״{a.goal}״</Text>
      <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{a.today} · {a.hours} שעות בשבוע · בערך {weeksAt(a.hours)} שבועות</Text>
      <Press role="link" label="לערוך את מה שכתבתי" onPress={() => router.push("/path-setup")} style={{ alignSelf: "flex-start" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Icon sf="pencil" md="edit" size={15} color={c.label} />
          <Text style={[type.subhead as any, { color: c.label, fontFamily: font.bold, textDecorationLine: "underline" }]}>לערוך את מה שכתבתי</Text>
        </View>
      </Press>
      {next ? (
        <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", paddingTop: 4 }}>
          <Icon sf="clock" md="schedule" size={16} color={c.secondaryLabel} />
          <Text style={[type.callout as any, { color: c.label, flex: 1 }]}><Text style={{ fontFamily: font.bold }}>הצעד הבא: </Text>{next.title}{next.minutes ? ` · ${next.minutes} דק׳` : ""}</Text>
        </View>
      ) : null}
      <View style={{ gap: 6 }}>
        <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{doneSteps} מתוך {all.length} צעדים</Text>
        <Progress value={doneSteps / all.length} color={c.accent} />
      </View>
    </View>
  );
}

type View_ = "path" | "doing" | "saved" | "done";

export function Learn() {
  const c = useColors();
  const router = useRouter();
  const [view, setView] = useState<View_>("path");
  const s = stages[currentStageIndex];
  const lessonsDone = courses.reduce((m, k) => m + k.done, 0);
  const list = view === "doing" ? items.filter(i => i.progress && !i.done) : view === "saved" ? items.filter(i => i.saved) : items.filter(i => i.done);
  return (
    <Screen tab title="המסלול שלי">
      <Segmented<View_> value={view} onChange={setView}
        options={[{ key: "path", label: "המסלול שלי" }, { key: "doing", label: "בתהליך" }, { key: "saved", label: "שמורים" }, { key: "done", label: "הושלמו" }]} />
      {view !== "path" ? (
        <View style={{ paddingHorizontal: 20 }}>
          {list.map((i, n) => <ItemRow key={i.id} item={i} first={n === 0} />)}
          {view === "done" ? <Row title="ציוני הדרך שלך" subtitle={`${milestones.filter(m => m.date).length} עד עכשיו`} href="/milestones" /> : null}
        </View>
      ) : (
        <>
          <Goal />
          <ContinueCard />
          <View style={{ flexDirection: "row", gap: 28, paddingHorizontal: 20 }}>
            <Stat value={`${Math.round(stageProgress(s) * 100)}%`} label={`משלב ${currentStageIndex + 1}`} />
            <Press role="link" label="ציוני דרך" onPress={() => router.push("/milestones")}>
              <Stat value={String(milestones.filter(m => m.date).length)} label="ציוני דרך" />
            </Press>
            <Stat value={String(lessonsDone)} label="שיעורים" />
          </View>
          <View style={{ gap: 14 }}>
            <Text style={[type.section as any, { color: c.label, paddingHorizontal: 20 }]}>פרקי המסלול</Text>
            <JourneyPath />
          </View>
          <Streak />
          <Section header="תכנית הליווי" footer="שמונה המפגשים של הליווי, ולכל מפגש השיעורים שלו. השיעורים פתוחים בכל חבילה.">
            <Row title={`${meetings.length} המפגשים`} subtitle={meetings.map(m => m.title).slice(0, 3).join(" · ") + " ועוד"} href="/program" />
            <Row title="אתגר סטורי של שבוע" subtitle="משימה אחת קטנה כל יום, שבעה ימים" href="/story-challenge" />
          </Section>
          <Section header="בדרך" footer="השיעורים ברצף, בשמע, עם כפתורים גדולים. ממשיכים מאיפה שעצרתם.">
            <Row title="מצב נסיעה" subtitle={`${audioLessons.length} שיעורים ברצף, ${Math.round(audioLessons.reduce((m, x) => m + total(x, "audio"), 0) / 60)} דק'`} href="/drive" />
          </Section>
          <Section header="סוכני AI" footer="כל סוכן עושה עבודה אחת, לפי השיטה שלמדתם בקורס.">
            {agents.map(g => <Row key={g.id} title={g.title} subtitle={g.subtitle} onPress={() => {}} />)}
          </Section>
        </>
      )}
    </Screen>
  );
}

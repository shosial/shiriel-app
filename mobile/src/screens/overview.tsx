// "היום שלי": the home screen. 17.12.2026 (black and cream): the date, a big greeting, "חשוב לדעת" (updates that close),
// today's tasks on a black card ("3 / 5 בוצעו") with the next one and its button, then the task list with tags.
// Top: the Si mark, the name and the date, a big greeting, and where you are on the journey (stage bar).
// Then the one next step on a dark ink card, with what it opens next; the streak and the money toward the goal
// side by side; the next milestone; today's steps 01-05; tomorrow; what is waiting; all the tools.
// Finishing the last step of the day shows a short celebration with the streak.
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Section, Row } from "@/components/grouped-list";
import { findLesson } from "@/data/lessons";
import { Press, tap } from "@/components/press";
import { Icon } from "@/components/icon";
import { JourneyBar, Seal, WeekDots, two } from "@/components/journey";
import { Celebrate } from "@/components/celebrate";
import { AppHeader } from "@/components/app-header";
import { items, kindLabel } from "@/data/library";
import { useColors, lift, heroFill } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { useColorScheme } from "react-native";
import { Tools } from "./tools";
import { me, shekel, today, tomorrow, updates, waiting } from "@/data/demo";
import { currentStageIndex, goal, income, milestones, stageProgress, stages } from "@/data/journey";
import { streak } from "@/data/lessons";

// a white card with soft corners (style 2 "airy and soft")
function useBox() {
  const c = useColors();
  return { backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous" as const, borderWidth: 1, borderColor: c.separator, ...lift(c) };
}

function Heading({ text, side }: { text: string; side?: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: 20 }}>
      <Text style={[type.section as any, { color: c.label }]}>{text}</Text>
      {side ? <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{side}</Text> : null}
    </View>
  );
}

function Masthead({ left }: { left: number }) {
  const c = useColors();
  return (
    <View style={{ gap: 22 }}>
      <AppHeader />
      <View style={{ gap: 4, paddingHorizontal: 20 }}>
        <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{today.dateLabel}</Text>
        <Text accessibilityRole="header" style={{ fontFamily: font.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.3, color: c.label }}>{today.greeting}, {me.name}</Text>
        <Text style={[type.callout as any, { color: c.secondaryLabel }]}>
          {left ? `עוד ${left} צעדים קטנים להיום. שנמשיך?` : "היום מאחוריך. אפשר לנוח."}
        </Text>
      </View>
    </View>
  );
}

// the lesson to continue, with its cover, like opening a magazine at the page you left
function ContinueLesson() {
  const c = useColors();
  const router = useRouter();
  const it = items[0];
  const box = useBox();
  return (
    <Press role="link" label={`להמשיך: ${it.title}`} onPress={() => router.push(`/lesson/${it.lessonId}`)} style={{ marginHorizontal: 20, gap: 12 }}>
      <Text style={[type.section as any, { color: c.label }]}>ממשיכים מאיפה שעצרת</Text>
      <View style={[box, { flexDirection: "row", gap: 14, padding: 12 }]}>
        <Image source={it.cover} style={{ width: 96, height: 112, borderRadius: 12 }} contentFit="cover" />
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={{ fontFamily: font.bold, fontSize: 13, color: c.accent }}>{kindLabel[it.kind]} · שיעור {findLesson(it.lessonId).number}</Text>
          <Text style={{ fontFamily: font.display, fontSize: 18, lineHeight: 23, color: c.label }}>{it.title}</Text>
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{it.progress ? `${it.minutes} דק׳ · ${Math.round(it.progress * 100)}% · עצרת בפרק 3` : `${it.minutes} דק׳ · סרטון עם קריינות`}</Text>
          <View style={{ height: 4, borderRadius: 2, backgroundColor: c.fill, flexDirection: "row", marginTop: 4 }}><View style={{ width: `${(it.progress ?? 0) * 100}%`, borderRadius: 2, backgroundColor: c.accent }} /></View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: "auto" }}>
            <Text style={[type.headline as any, { color: c.label }]}>להמשיך</Text>
            <Icon sf="arrow.left" md="arrow_back" size={16} color={c.label} />
          </View>
        </View>
      </View>
    </Press>
  );
}

// where you are on the journey: one line and the stage bar; opens the journey
function JourneyStrip() {
  const c = useColors();
  const router = useRouter();
  const s = stages[currentStageIndex];
  return (
    <Press role="link" onPress={() => router.navigate("/learn")} label={`המסלול שלי: שלב ${currentStageIndex + 1}, ${s.title}`} style={{ marginHorizontal: 20, gap: 9 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
        <Text style={{ fontFamily: font.bold, fontSize: 14, color: c.label }}>המסלול שלי <Text style={{ fontFamily: font.regular, color: c.secondaryLabel }}>· שלב {currentStageIndex + 1}, {s.title}</Text></Text>
        <Text style={{ fontFamily: font.num, fontSize: 13, color: c.label }}>{two(currentStageIndex + 1)} / {two(stages.length)}</Text>
      </View>
      <JourneyBar count={stages.length} current={currentStageIndex} progress={stageProgress(s)} />
    </Press>
  );
}

// today's tasks on the hero card: how many are done, a bar, the next one and its button
function TodayCard({ steps, onDone }: { steps: typeof today.steps; onDone: (id: string) => void }) {
  const c = useColors();
  const done = steps.filter(s => s.done).length;
  const next = steps.find(s => !s.done);
  return (
    <Animated.View entering={FadeInDown.duration(420)} style={{ ...heroFill(c), marginHorizontal: 20, borderRadius: 22, borderCurve: "continuous", padding: 20, gap: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }} accessible accessibilityLabel={`${done} מתוך ${steps.length} בוצעו`}>
        <Text style={{ fontFamily: font.black, fontSize: 40, lineHeight: 44, color: c.onHero, writingDirection: "ltr" }}>{done} / {steps.length}</Text>
        <Text style={[type.subhead as any, { color: c.heroSub }]}>בוצעו היום</Text>
      </View>
      <View style={{ height: 5, borderRadius: 3, flexDirection: "row" }}>
        <View style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, borderRadius: 3, backgroundColor: c.onHero, opacity: 0.2 }} />
        <View style={{ width: `${(done / steps.length) * 100}%`, borderRadius: 3, backgroundColor: c.onHero }} />
      </View>
      <Animated.View key={next?.id ?? "done"} entering={FadeIn.duration(320)} style={{ gap: 4, marginTop: 4 }}>
        <Text style={[type.footnote as any, { color: c.heroSub, fontFamily: font.bold }]}>{next ? "הצעד הבא" : "סיימת להיום"}</Text>
        <Text style={{ fontFamily: font.display, fontSize: 22, lineHeight: 28, color: c.onHero, writingDirection: "rtl" }}>
          {next ? next.text : "זהו להיום. נתראה מחר."}
        </Text>
        {next?.unlocks ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 }}>
            <Icon sf="lock.open" md="lock_open" size={14} color={c.heroSub} />
            <Text style={[type.footnote as any, { color: c.heroSub, flex: 1 }]}>אחרי זה נפתח: {next.unlocks}</Text>
          </View>
        ) : null}
      </Animated.View>
      {next ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 20 }}>
          <Press onPress={() => onDone(next.id)} label="עשיתי">
            <View style={{ backgroundColor: c.onHero, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 24, flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Text style={[type.headline as any, { color: c.hero }]}>עשיתי</Text>
              <Icon sf="arrow.left" md="arrow_back" size={16} color={c.hero} />
            </View>
          </Press>
          <Press onPress={() => {}} label="להעביר למחר">
            <Text style={[type.headline as any, { color: c.heroSub, fontFamily: font.medium }]}>להעביר למחר</Text>
          </Press>
        </View>
      ) : null}
    </Animated.View>
  );
}

// "חשוב לדעת": short updates; the first on a soft cream card, the rest white; each one closes
function Updates() {
  const c = useColors();
  const router = useRouter();
  const [open, setOpen] = useState(updates);
  if (!open.length) return null;
  return (
    <View style={{ gap: 10 }}>
      <Heading text="חשוב לדעת" side={`${open.length} עדכונים`} />
      {open.map((u, i) => {
        const strong = i === 0;
        const ink = strong ? c.blushInk : c.label;
        return (
          <Animated.View key={u.id} entering={FadeInDown.duration(360).delay(i * 60)}
            style={[{ marginHorizontal: 20, borderRadius: 18, borderCurve: "continuous", flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, paddingStart: 14, paddingEnd: 8 },
              strong ? { backgroundColor: c.blush } : { backgroundColor: c.cell, borderWidth: 1, borderColor: c.separator, ...lift(c) }]}>
            <Press role="link" label={u.title} onPress={() => router.push(u.href)} style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ width: 36, height: 36, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: strong ? c.cell : c.fill }}>
                <Icon sf={u.sf} md={u.md} size={19} color={strong ? c.blushInk : c.tint} />
              </View>
              <View style={{ flex: 1, gap: 1 }}>
                <Text style={[type.headline as any, { color: ink, fontSize: 16 }]}>{u.title}</Text>
                <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{u.sub}</Text>
              </View>
            </Press>
            <Press label="לסגור את העדכון" onPress={() => setOpen(open.filter(x => x.id !== u.id))}>
              <View style={{ padding: 8 }}><Icon sf="xmark" md="close" size={15} color={c.tertiaryLabel} /></View>
            </Press>
          </Animated.View>
        );
      })}
    </View>
  );
}

// streak and money, side by side, in big light numerals
function Numbers() {
  const c = useColors();
  const router = useRouter();
  const now = income[income.length - 1];
  const counted = streak.week[streak.todayIndex];
  const box = useBox();
  return (
    <View style={{ flexDirection: "row", marginHorizontal: 20, gap: 12 }}>
      <View style={[box, { flex: 1, gap: 4, padding: 16 }]}>
        <Text style={{ fontFamily: font.numLight, fontSize: 32, lineHeight: 38, color: c.label }}>{streak.days}</Text>
        <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{counted ? "ימים ברצף" : "ימים ברצף · צעד אחד היום שומר"}</Text>
        <View style={{ marginTop: 6 }}><WeekDots week={streak.week} today={streak.todayIndex} /></View>
      </View>
      <Press role="link" onPress={() => router.push("/money")} label="הכסף שלי" style={[box, { flex: 1.25, gap: 4, padding: 16 }]}>
        <Text style={{ fontFamily: font.numLight, fontSize: 32, lineHeight: 38, color: c.label, writingDirection: "ltr", textAlign: "right" }}>{shekel(now.total)}</Text>
        <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>החודש, מתוך {shekel(goal.monthly)}</Text>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: c.fill, marginTop: 12, flexDirection: "row" }}>
          <View style={{ width: `${Math.min(1, now.total / goal.monthly) * 100}%`, borderRadius: 2, backgroundColor: c.accent }} />
        </View>
      </Press>
    </View>
  );
}

function NextMilestone() {
  const c = useColors();
  const router = useRouter();
  const next = milestones.find(m => !m.date)!;
  const box = useBox();
  return (
    <Press role="link" onPress={() => router.push("/milestones")} label={`ציון הדרך הבא: ${next.title}`} style={[box, { marginHorizontal: 20, padding: 16 }]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <Seal mark={next.mark} state="next" size={56} />
        <View style={{ flex: 1, gap: 1 }}>
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>ציון הדרך הבא</Text>
          <Text style={[type.title3 as any, { color: c.label }]}>{next.title}</Text>
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{next.hint}</Text>
        </View>
        <Icon sf="chevron.forward" md="chevron_left" size={14} color={c.tertiaryLabel} weight="semibold" />
      </View>
    </Press>
  );
}

function Steps({ steps, onToggle }: { steps: typeof today.steps; onToggle: (id: string) => void }) {
  const c = useColors();
  const nextId = steps.find(s => !s.done)?.id;
  const box = useBox();
  return (
    <View style={[box, { marginHorizontal: 20, paddingHorizontal: 16 }]}>
      {steps.map((s, i) => {
        const isNext = s.id === nextId;
        const urgent = (s as { urgent?: boolean }).urgent && !s.done;
        return (
          <Press key={s.id} onPress={() => onToggle(s.id)} label={`${s.text}${s.done ? ", בוצע" : ""}`}
            style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 13, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: c.separator }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: s.done ? c.tint : "transparent", borderWidth: s.done ? 0 : 1.5, borderColor: isNext ? c.accent : c.tertiaryLabel }}>
              {s.done ? <Icon sf="checkmark" md="check" size={13} color={c.onTint} weight="bold" /> : null}
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={[type.body as any, {
                writingDirection: "rtl",
                color: s.done ? c.tertiaryLabel : c.label,
                fontFamily: isNext ? font.bold : font.regular,
                textDecorationLine: s.done ? "line-through" : "none",
              }]}>{s.text}</Text>
              <Text style={[type.footnote as any, { color: c.tertiaryLabel }]}>{s.why}</Text>
            </View>
            {urgent ? (
              <View style={{ backgroundColor: c.blush, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}>
                <Text style={{ fontFamily: font.bold, fontSize: 12, color: c.blushInk }}>דחוף</Text>
              </View>
            ) : null}
          </Press>
        );
      })}
    </View>
  );
}

export function Overview() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const web = process.env.EXPO_OS === "web";
  const [steps, setSteps] = useState(today.steps);
  const [party, setParty] = useState(false);
  const done = steps.filter(s => s.done).length;
  const markDone = (id: string) => {
    tap();
    const list = steps.map(s => (s.id === id ? { ...s, done: true } : s));
    setSteps(list);
    if (list.every(s => s.done)) setTimeout(() => setParty(true), 350);
  };
  const toggle = (id: string) => {
    const s = steps.find(x => x.id === id);
    if (s && !s.done) return markDone(id);
    setSteps(steps.map(x => (x.id === id ? { ...x, done: false } : x)));
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1, backgroundColor: c.groupedBackground }}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: web ? 110 : 40, gap: 22, width: "100%", maxWidth: 680, alignSelf: "center" }}>
        <Masthead left={steps.length - done} />
        <Updates />
        <View style={{ gap: 10 }}>
          <Heading text="המשימות של היום" />
          <TodayCard steps={steps} onDone={markDone} />
          <Steps steps={steps} onToggle={toggle} />
        </View>
        <JourneyStrip />
        <ContinueLesson />
        <Numbers />
        <NextMilestone />


        <Press role="link" onPress={() => router.navigate("/ask")} label="לשאול את העוזרת" style={{ marginHorizontal: 20 }}>
          <View style={{ backgroundColor: c.soft, borderRadius: 18, borderCurve: "continuous", paddingVertical: 16, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Text style={[type.body as any, { color: c.label, flex: 1 }]}>נתקעת? <Text style={{ fontFamily: font.bold }}>לשאול את העוזרת</Text></Text>
            <Icon sf="arrow.left" md="arrow_back" size={18} color={c.label} />
          </View>
        </Press>


        <View style={{ gap: 6 }}>
          <Heading text="מחר" side="יום שלישי, 17.11" />
          <View style={{ backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, marginHorizontal: 20, paddingHorizontal: 16 }}>
            {tomorrow.map((t, i) => (
              <View key={t.id} style={{ flexDirection: "row", gap: 16, paddingVertical: 12, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: c.separator }}>
                <Text style={{ fontFamily: font.num, fontSize: 15, lineHeight: 23, color: c.label, width: 46 }}>{t.time}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[type.body as any, { color: c.label }]}>{t.title}</Text>
                  <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{t.sub}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <Section header="מחכה לך">
          {waiting.map(w => <Row key={w.id} title={w.title} href={w.href} />)}
        </Section>

        <Tools />
      </ScrollView>
      {party ? (
        <Celebrate mark={String(streak.days)} eyebrow="יום שלם" title="כל הצעדים של היום"
          line={`${streak.days} ימים ברצף.`} onClose={() => setParty(false)} />
      ) : null}
    </View>
  );
}

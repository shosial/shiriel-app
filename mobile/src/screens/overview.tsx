// "היום שלי": the home screen, three things only (24.12.2026): today's one task on the black card, the step that comes
// after it, and the number that is moving. Everything else is behind the other tabs.
// The daily loop: one task a day. Finishing it drops in a check, moves the number, and tomorrow's task is already waiting.
// The days in a row stand under the greeting. Reaching the end of a stage or a milestone opens a short celebration. The number also says what changed since yesterday.
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, ZoomIn } from "react-native-reanimated";
import { useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Press, tap } from "@/components/press";
import { Icon } from "@/components/icon";
import { Celebrate } from "@/components/celebrate";
import { AppHeader } from "@/components/app-header";
import { useColors, useTodayColors, lift, heroFill } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { useLook } from "@/theme/look";
import { shekel, today } from "@/data/demo";
import { stepKind } from "@/data/journey";
import { stageOf } from "@/data/training";
import { comeback, identityLine } from "@/data/identity";
import { dateLabel, greeting, isoDay, mine, useJourney, useMoney, useFocus, useQuiet, useReached, useSince, useStreak } from "@/data/mine";
import { useName, useUser } from "@/data/user";
import { talk } from "@/data/together";
import { streakText, minutesText, outOf, stepsText } from "@/data/format";

type Step = { id: string; text: string; stage?: string; why?: string; first?: string; lessonId?: string; href?: Href; milestone?: boolean };

// every task says which stage of the path it is from
const withStage = (s: Step) => (s.stage ? `${s.stage} · ${s.why}` : s.why);

// today's one task, the step after it, and whether today's was already done: the sample student's day, or the user's own path
function useDay() {
  const { sample, onboarded } = useUser();
  const j = useJourney();
  const focus = useFocus();
  const [closed, setClosed] = useState<string[]>([]);
  const [rest, setRest] = useState(false);
  const own: Step[] = j.stages.slice(j.current).flatMap(s => s.steps.filter(x => !x.done).map(x => ({ stage: `שלב ${(x.lessonId && x.first && stageOf(x.lessonId)?.number) || j.stages.indexOf(s) + 1}`,
    id: x.id, text: x.title, first: x.first, lessonId: x.lessonId, href: x.lessonId ? `/lesson/${x.lessonId}` as Href : x.href, milestone: x.kind === "milestone",
    why: x.kind === "lesson" ? `שיעור · ${minutesText(x.minutes ?? 5)}` : x.minutes ? `${stepKind[x.kind]} · ${minutesText(x.minutes)}` : x.kind === "asset" ? "נכנס לתיק העבודות שלך" : stepKind[x.kind],
  })));
  const all = j.stages.flatMap(s => s.steps);
  const kept = all.find(s => s.id === focus);
  const first = own[0]?.id;
  // home is already mounted behind the welcome questions, so nothing is chosen before they are answered.
  // chosen once a day; chosen again only when the path was changed and the task is no longer on it
  useEffect(() => { if (onboarded && !sample && first && !kept) mine.setFocus(first); }, [onboarded, sample, first, !!kept]);
  if (sample) {
    const open: Step[] = today.steps.filter(s => !s.done && !closed.includes(s.id)).map(s => ({ id: s.id, text: s.text, why: s.why }));
    return { task: rest ? undefined : open[0], next: open[rest ? 0 : 1], finish: (id: string) => { setClosed([...closed, id]); setRest(true); }, more: () => setRest(false) };
  }
  const done = !!kept?.done || !first;
  const task = done ? undefined : own.find(s => s.id === kept?.id) ?? own[0];
  const next = own.find(s => s.id !== task?.id);
  return { task, next, finish: (id: string) => mine.stepDone(id, task?.text ?? ""), more: () => first && mine.setFocus(first) };
}

// the check that closes the day: the ring opens, and the mark drops in
function DoneMark() {
  const c = useTodayColors();
  const reduced = useReducedMotion();
  return (
    <Animated.View entering={reduced ? undefined : ZoomIn.springify().damping(11)} style={{ width: 64, height: 64, borderRadius: 32, borderWidth: 3, borderColor: c.heroAccent, alignItems: "center", justifyContent: "center" }}>
      <Animated.View entering={reduced ? undefined : ZoomIn.delay(220).springify().damping(9)}><Icon sf="checkmark" md="check" size={34} color={c.heroAccent} weight="bold" /></Animated.View>
    </Animated.View>
  );
}

function TodayCard({ step, more, onDone }: { step?: Step; more?: () => void; onDone: (id: string) => void }) {
  const c = useTodayColors();
  const router = useRouter();
  const streak = useStreak();
  const href = step?.href;
  const button = step?.lessonId ? "להתחיל את השיעור" : href ? "להתחיל" : step?.milestone ? "הגעתי לזה" : "עשיתי";
  const word = talk[talk.length - 1];
  return (
    <Animated.View entering={FadeInDown.duration(420)} style={{ ...heroFill(c), marginHorizontal: 20, borderRadius: 22, borderCurve: "continuous", padding: 24, gap: 20 }}>
      {step ? (
        <Animated.View key={step.id} entering={FadeIn.duration(320)} style={{ gap: 8 }}>
          <Text style={[type.subhead as any, { color: c.heroSub, fontFamily: font.bold }]}>המשימה של היום</Text>
          <Text style={{ fontFamily: font.display, fontSize: 28, lineHeight: 35, color: c.onHero, writingDirection: "rtl" }}>{step.text}</Text>
          {step.why ? <Text style={[type.callout as any, { color: c.heroSub }]}>{withStage(step)}</Text> : null}
          {step.first ? <Text style={[type.callout as any, { color: c.onHero, writingDirection: "rtl" }]}>{step.first}</Text> : null}
        </Animated.View>
      ) : (
        <View key="done" style={{ gap: 14 }}>
          <DoneMark />
          <View style={{ gap: 4 }}>
            <Text style={{ fontFamily: font.display, fontSize: 28, lineHeight: 35, color: c.onHero, writingDirection: "rtl" }}>עשית את של היום</Text>
            <Text style={[type.callout as any, { color: c.heroSub }]}>{streak.days > 1 ? `${streakText(streak.days)}. אפשר לסגור את הטלפון.` : "היום הראשון נספר. מחר ממשיכים מכאן."}</Text>
          </View>
          {/* a word from the community: an example until the real one is connected, and marked so */}
          <Press role="link" label="הודעה לדוגמה מהקהילה" onPress={() => router.push("/together")}>
            <View style={{ borderTopWidth: 1, borderTopColor: "rgba(150,140,130,0.4)", paddingTop: 14, gap: 3 }}>
              <Text style={[type.subhead as any, { color: c.heroSub }]}>מהקהילה · הודעה לדוגמה</Text>
              <Text style={[type.callout as any, { color: c.onHero, writingDirection: "rtl" }]}>{`״${word.text}״`}</Text>
            </View>
          </Press>
        </View>
      )}
      {step ? (
        <Press onPress={() => (href ? router.push(href) : onDone(step.id))} label={button}>
          <View style={{ backgroundColor: c.cta, borderRadius: c.ctaRadius, paddingVertical: 15, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <Text style={[type.headline as any, { color: c.onCta, fontSize: 18 }]}>{button}</Text>
            <Icon sf={step.lessonId ? "play.fill" : href ? "arrow.left" : "checkmark"} md={step.lessonId ? "play_arrow" : href ? "arrow_back" : "check"} size={20} color={c.onCta} />
          </View>
        </Press>
      ) : more ? (
        <Press onPress={more} label="יש לי כוח לעוד צעד" style={{ alignSelf: "flex-start" }}>
          <Text style={[type.callout as any, { color: c.onHero, textDecorationLine: "underline", paddingVertical: 6 }]}>יש לי כוח לעוד צעד</Text>
        </Press>
      ) : null}
    </Animated.View>
  );
}

// the days in a row, right under the greeting: the reason to come back tomorrow (Shiriel, 24.12.2026). Gold, because it is
// something achieved; today's ring stays open until today's task is done.
function StreakLine() {
  const c = useColors();
  const router = useRouter();
  const { days, week, todayIndex } = useStreak();
  const now = week[todayIndex];
  const line = now ? "היום כבר נספר. מחר ממשיכים את הרצף." : days ? "משימה אחת היום, והרצף ממשיך." : "המשימה של היום פותחת רצף חדש.";
  const letters = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
  return (
    <Press role="link" label={`${days ? `${streakText(days)}. ` : ""}${line}`} onPress={() => router.push("/milestones")} style={{ marginHorizontal: 20, gap: 12 }}>
      <View style={{ gap: 1 }}>
        <Text style={{ fontFamily: font.display, fontSize: 24, lineHeight: 30, color: days ? c.accent : c.label, writingDirection: "rtl" }}>{days ? streakText(days) : "הרצף מתחיל היום"}</Text>
        <Text style={[type.callout as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{line}</Text>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        {letters.map((d, i) => (
          <View key={d} style={{ width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: week[i] ? c.accent : "transparent", borderWidth: week[i] ? 0 : i === todayIndex ? 2.5 : 1, borderColor: i === todayIndex ? c.accent : c.separator }}>
            {week[i] ? <Icon sf="checkmark" md="check" size={17} color={c.cell} weight="bold" />
              : <Text style={{ fontFamily: i === todayIndex ? font.bold : font.regular, fontSize: 15, color: i === todayIndex ? c.label : c.secondaryLabel }}>{d}</Text>}
          </View>
        ))}
      </View>
    </Press>
  );
}

function useBox() {
  const c = useColors();
  return { marginHorizontal: 20, padding: 18, backgroundColor: c.cell, borderRadius: 20, borderCurve: "continuous" as const, borderWidth: 1, borderColor: c.separator, ...lift(c) };
}

function NextStep({ step, tomorrow }: { step?: Step; tomorrow: boolean }) {
  const c = useColors();
  const router = useRouter();
  const box = useBox();
  if (!step) return null;
  return (
    <Press role="link" label={`${tomorrow ? "מחר" : "הצעד הבא"}: ${step.text}`} onPress={() => router.push(step.href ?? "/path")}
      style={[box, { flexDirection: "row", alignItems: "center", gap: 14 }]}>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[type.footnote as any, { color: c.secondaryLabel, fontFamily: font.bold }]}>{tomorrow ? "המשימה של מחר כבר מחכה" : "הצעד הבא"}</Text>
        <Text style={[type.headline as any, { color: c.label, fontSize: 19, lineHeight: 25, writingDirection: "rtl" }]}>{step.text}</Text>
        {step.why ? <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{withStage(step)}</Text> : null}
      </View>
      <Icon sf="chevron.forward" md="chevron_left" size={16} color={c.tertiaryLabel} weight="semibold" />
    </Press>
  );
}

// the bar moves to its new place, so a finished step is seen
function Grow({ part }: { part: number }) {
  const c = useColors();
  const at = useSharedValue(part);
  useEffect(() => { at.value = withTiming(part, { duration: 900 }); }, [part]);
  const style = useAnimatedStyle(() => ({ width: `${at.value * 100}%` }));
  return <Animated.View style={[{ borderRadius: 4, backgroundColor: c.accent }, style]} />;
}

// the one number that moves: the month's income once there is any, and until then the steps on the path
function Moving() {
  const c = useColors();
  const router = useRouter();
  const box = useBox();
  const money = useMoney();
  const j = useJourney();
  const now = money.now.total;
  const before = money.months[money.months.length - 2]?.total ?? 0;
  const paid = now > 0;
  // the night look shows the months themselves, the newest in the bright color
  const chart = useLook() === "night" && paid;
  const top = Math.max(1, ...money.months.map(m => m.total));
  const part = paid ? (money.goal ? now / money.goal : 0) : j.stepsDone / j.stepsTotal;
  const since = useSince(j.allDone);
  const line = since ? `${since.from}: ${stepsText(since.steps)} קדימה.` : paid
    ? now > before && before > 0 ? `${shekel(now - before)} יותר מהחודש הקודם` : money.goal ? `מתוך ${shekel(money.goal)}, היעד שלך` : "ההכנסה שנרשמה החודש"
    : j.doneToday ? "המספר זז היום. יפה!" : "המספר הזה יזוז כשהמשימה של היום תסתיים.";
  return (
    <Press role="link" label="המדד שזז" onPress={() => router.push(paid ? "/money" : "/path")} style={[box, { gap: 10 }]}>
      <Text style={[type.footnote as any, { color: c.secondaryLabel, fontFamily: font.bold }]}>המדד שזז</Text>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <Text style={{ fontFamily: font.display, fontSize: 36, lineHeight: 42, color: c.label }}>{paid ? shekel(now) : outOf(j.stepsDone, j.stepsTotal)}</Text>
        <Text style={[type.callout as any, { color: c.secondaryLabel }]}>{paid ? "הכנסה החודש" : j.inCore ? "צעדים במסלול הליבה" : "צעדים במסלול"}</Text>
      </View>
      {chart ? (
        <View accessible={false} style={{ flexDirection: "row", alignItems: "flex-end", gap: 8, height: 96, marginTop: 4 }}>
          {money.months.map((m, i) => (
            <View key={m.month} style={{ flex: 1, gap: 6 }}>
              <View style={{ height: Math.max(4, (m.total / top) * 70), borderRadius: 8, borderCurve: "continuous", backgroundColor: i === money.months.length - 1 ? c.accent : c.fill }} />
              <Text numberOfLines={1} style={{ fontFamily: font.regular, fontSize: 14, lineHeight: 18, textAlign: "center", color: c.secondaryLabel }}>{m.month}</Text>
            </View>
          ))}
        </View>
      ) : part || !paid ? (
        <View style={{ height: 8, borderRadius: 4, backgroundColor: c.fill, flexDirection: "row" }}>
          <Grow part={Math.min(1, part)} />
        </View>
      ) : null}
      <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{line}</Text>
    </Press>
  );
}

export function Overview() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { sample } = useUser();
  const name = useName();
  const { task, next, finish, more } = useDay();
  const { allDone } = useJourney();
  const reached = useReached();
  useEffect(() => { if (!sample) mine.opened(allDone); }, [sample]);
  const onDone = (id: string) => { tap(); finish(id); };
  const quiet = useQuiet();
  const hello = sample ? today.greeting : greeting();
  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1, backgroundColor: c.groupedBackground }}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 40, gap: 22, width: "100%", maxWidth: 680, alignSelf: "center" }}>
        <AppHeader />
        <View style={{ gap: 4, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4 }}>
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{sample ? today.dateLabel : dateLabel()}</Text>
          <Text accessibilityRole="header" style={[type.largeTitle as any, { color: c.label }]}>{name ? `${hello}, ${name}` : hello}</Text>
          <Text style={[type.callout as any, { color: c.secondaryLabel }]}>{quiet && !sample ? comeback : identityLine(isoDay())}</Text>
        </View>
        <StreakLine />
        <TodayCard step={task} more={next && more} onDone={onDone} />
        <NextStep step={next} tomorrow={!task} />
        <Moving />
      </ScrollView>
      {reached ? <Celebrate key={reached.ids[0]} mark={reached.mark} eyebrow={reached.eyebrow} title={reached.title} line={reached.line} onClose={() => mine.celebrated(reached.ids)} /> : null}
    </View>
  );
}

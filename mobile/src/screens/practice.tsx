// "תרגילי החלטה": a business, its numbers, and a decision. The answer matters less than the reason, so every choice shows
// why, and a wrong one can be tried again. The cases are in data/practice.ts.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons, Note } from "@/components/form";
import { Press, tap } from "@/components/press";
import { useColors, heroFill } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { drills, findDrill, type Choice } from "@/data/practice";
import { mine, usePracticeDone } from "@/data/mine";
import { findLesson } from "@/data/lessons";

export function Practice() {
  const done = usePracticeDone();
  const mark = (id: string) => (done(id) ? "בוצע" : undefined);
  return (
    <Screen back title="לחשוב כמו שותף" subtitle="לפני שנוגעים בתוכן, מבינים את העסק. כאן מתאמנים על ההחלטה, לא על הזיכרון.">
      <Section header="שיחת אבחון">
        <Row title="סימולציה: שיחה עם בעל עסק" subtitle="חמש החלטות, ובסוף רואים מה גילית" value={mark("talk")} href="/simulation" />
      </Section>
      <Section header="תרגילי החלטה" footer="העסקים והמספרים מומצאים, כדי להתאמן.">
        {drills.map(d => <Row key={d.id} title={d.title} subtitle={d.line} value={mark(d.id)} href={`/drill/${d.id}`} />)}
      </Section>
      <Section header="ואז על עסק אמיתי">
        <Row title="לאבחן את העסק שלי" subtitle="שש שורות, ונכנס לתיק העבודות" href="/asset/diagnosis" />
      </Section>
    </Screen>
  );
}

export function Option({ text, state, onPress }: { text: string; state?: "good" | "ok" | "no"; onPress?: () => void }) {
  const c = useColors();
  const border = state === "good" ? c.green : state === "ok" || state === "no" ? c.orange : c.separator;
  return (
    <Press label={text} onPress={onPress}>
      <View style={{ backgroundColor: c.cell, borderRadius: 14, borderCurve: "continuous", borderWidth: state ? 2 : 1, borderColor: border, paddingVertical: 14, paddingHorizontal: 16 }}>
        <Text style={[type.body as any, { color: c.label, writingDirection: "rtl" }]}>{text}</Text>
      </View>
    </Press>
  );
}

export function DrillScreen({ id }: { id: string }) {
  const c = useColors();
  const router = useRouter();
  const d = findDrill(id);
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState<Choice>();
  const [first, setFirst] = useState<number[]>([]);
  if (!d) return <Screen back title="התרגיל לא נמצא"><Note>אפשר לחזור לרשימת התרגילים.</Note></Screen>;
  const over = step >= d.steps.length;
  const s = d.steps[Math.min(step, d.steps.length - 1)];
  const choose = (o: Choice) => { tap(); setPick(o); if (first.length === step) setFirst([...first, o.score]); };
  const next = () => {
    setPick(undefined);
    setStep(step + 1);
    if (step === d.steps.length - 1) mine.practiceDone(d.id, d.title);
  };
  const right = first.filter(x => x === 2).length;
  return (
    <Screen back title={d.title} subtitle={over ? undefined : `החלטה ${step + 1} מתוך ${d.steps.length}`}>
      <View style={{ ...heroFill(c), marginHorizontal: 20, borderRadius: 20, borderCurve: "continuous", padding: 20, gap: 14 }}>
        <Text style={[type.callout as any, { color: c.onHero, lineHeight: 24, writingDirection: "rtl" }]}>{d.business}</Text>
        <View style={{ gap: 8 }}>
          {d.facts.map(([k, v]) => (
            <View key={k} style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
              <Text style={[type.subhead as any, { color: c.heroSub }]}>{k}</Text>
              <Text style={[type.subhead as any, { color: c.onHero, fontFamily: font.bold, flexShrink: 1, textAlign: "left", writingDirection: "rtl" }]}>{v}</Text>
            </View>
          ))}
        </View>
      </View>
      {over ? (
        <Animated.View entering={FadeInDown.duration(300)} style={{ gap: 20 }}>
          <View style={{ paddingHorizontal: 20, gap: 6 }}>
            <Text style={[type.title2 as any, { color: c.label }]}>{right === d.steps.length ? "שלוש החלטות של שותף אמיתי" : "זה בדיוק האימון"}</Text>
            <Text style={[type.body as any, { color: c.secondaryLabel, lineHeight: 25 }]}>{right === d.steps.length ? "הבנת איפה הבעיה לפני שהצעת פתרון. על זה משלמים." : `${right === 0 ? "הפעם" : right === 1 ? "החלטה אחת הייתה מדויקת" : "שתי החלטות היו מדויקות"}${right ? " מהניסיון הראשון" : " עוד לא קלענו מהניסיון הראשון"}. מה שנשאר הוא לשאול קודם ״איפה זה נתקע״, ורק אז לבחור פעולה.`}</Text>
          </View>
          <Section header="להעמיק"><Row title={findLesson(d.lessonId).title} subtitle="השיעור שמסביר את הדרך" href={`/lesson/${d.lessonId}`} /></Section>
          <Buttons>
            <Button flex title="סיימתי" onPress={() => (router.canGoBack() ? router.back() : router.replace("/practice"))} />
            <Button outline title="עוד פעם" onPress={() => { setStep(0); setFirst([]); }} />
          </Buttons>
        </Animated.View>
      ) : (
        <Animated.View key={step} entering={FadeInDown.duration(260)} style={{ paddingHorizontal: 20, gap: 12 }}>
          <Text style={[type.title3 as any, { color: c.label, writingDirection: "rtl" }]}>{s.q}</Text>
          {s.options.map(o => <Option key={o.text} text={o.text} state={pick === o ? (o.score === 2 ? "good" : o.score ? "ok" : "no") : undefined} onPress={() => choose(o)} />)}
          {pick ? (
            <Animated.View key={pick.text} entering={FadeInDown.duration(240)} style={{ backgroundColor: pick.score === 2 ? c.sage : c.sand, borderRadius: 14, borderCurve: "continuous", padding: 16, gap: 12 }}>
              <Text style={[type.headline as any, { color: pick.score === 2 ? c.sageInk : c.sandInk }]}>{pick.score === 2 ? "החלטה טובה" : pick.score ? "קרוב. יש החלטה חזקה יותר" : "כדאי לחשוב שוב"}</Text>
              <Text style={[type.callout as any, { color: c.label, lineHeight: 24, writingDirection: "rtl" }]}>{pick.why}</Text>
              {pick.score === 2 ? <Button title={step < d.steps.length - 1 ? "להחלטה הבאה" : "לסיכום"} onPress={next} /> : <Text style={[type.subhead as any, { color: c.label }]}>אפשר לבחור תשובה אחרת.</Text>}
            </Animated.View>
          ) : null}
        </Animated.View>
      )}
    </Screen>
  );
}

// The short welcome for a new user (24.12.2026), and the same questions again from "לערוך את מה שכתבתי".
// Four questions, one per screen: where they start, what is most stuck now, how much time a day, and the goal in their
// own words. Then the path is built in front of them, stage by stage, from the answers, down to today's first task.
// The name is optional and stays on the device. "לראות דוגמה מלאה" opens the app with the sample student's data.
import { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { Press, tap } from "@/components/press";
import { Button } from "@/components/form";
import { OwnBusiness } from "@/components/own-business";
import { useColors, heroFill } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { goalExamples, minuteOptions, path, startOptions, stuckOptions, weeksAt, type PathAnswers } from "@/data/path";
import { stepKind } from "@/data/journey";
import { buildStages } from "@/data/mine";
import { user, useUser } from "@/data/user";
import { minutesText, perDayText, weeksText } from "@/data/format";

function Choice({ text, line, on, onPress }: { text: string; line?: string; on: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Press onPress={onPress} label={text}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 16, backgroundColor: c.cell, borderRadius: 16, borderCurve: "continuous", borderWidth: 2, borderColor: on ? c.label : c.separator }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: on ? 7 : 1.5, borderColor: on ? c.label : c.tertiaryLabel }} />
        <View style={{ flex: 1, gap: 1 }}>
          <Text style={[type.headline as any, { color: c.label }]}>{text}</Text>
          {line ? <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{line}</Text> : null}
        </View>
      </View>
    </Press>
  );
}

const questions = [
  { title: "מאיפה מתחילים?", line: "כדי שהמסלול יתחיל במקום הנכון." },
  { title: "מה הכי תקוע עכשיו?", line: "עם זה נתחיל." },
  { title: "כמה זמן יש ביום?", line: "גם מעט זמן מספיק. אפשר לשנות בכל רגע." },
  { title: "מה היעד שלך?", line: "במילים שלך: כמה, עד מתי, ומה זה ישנה." },
];

// the ten stages appear one by one, and it all ends in one thing: today's first task (24.12.2026)
function Built({ a, name, onDone, edit }: { a: PathAnswers; name: string; onDone: () => void; edit?: boolean }) {
  const c = useColors();
  const stages = buildStages(a);
  const first = stages.findIndex(s => !s.optional);
  const step = stages[first].steps[0];
  const skip = stages.some(s => s.optional);
  return (
    <View style={{ gap: 22 }}>
      <Animated.View entering={FadeIn.duration(300)} style={{ gap: 6 }}>
        <Text accessibilityRole="header" style={[type.largeTitle as any, { color: c.label }]}>{name ? `${name}, זה המסלול שלך` : "זה המסלול שלך"}</Text>
        <Text style={[type.body as any, { color: c.secondaryLabel, lineHeight: 26 }]}>{`״${a.goal}״. ${perDayText(a.minutes)} ביום, בערך ${weeksText(weeksAt(a))}.`}</Text>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(1700).duration(420)} style={{ ...heroFill(c), borderRadius: 22, borderCurve: "continuous", padding: 22, gap: 16 }}>
        <View style={{ gap: 6 }}>
          <Text style={[type.subhead as any, { color: c.heroSub, fontFamily: font.bold }]}>והמשימה הראשונה שלך היום היא זו</Text>
          <Text style={{ fontFamily: font.display, fontSize: 26, lineHeight: 32, color: c.onHero, writingDirection: "rtl" }}>{step.title}</Text>
          <Text style={[type.callout as any, { color: c.heroSub }]}>{`${stepKind[step.kind]}${step.minutes ? ` · ${minutesText(step.minutes)}` : ""}`}</Text>
          {step.first ? <Text style={[type.callout as any, { color: c.onHero, writingDirection: "rtl" }]}>{step.first}</Text> : null}
        </View>
        <Press onPress={onDone} label={edit ? "חזרה למסלול" : "מתחילים"}>
          <View style={{ backgroundColor: c.cta, borderRadius: 14, paddingVertical: 15, alignItems: "center" }}>
            <Text style={[type.headline as any, { color: c.onCta, fontSize: 18 }]}>{edit ? "חזרה למסלול" : "מתחילים"}</Text>
          </View>
        </Press>
      </Animated.View>
      <Animated.View entering={FadeIn.delay(2100).duration(420)}><OwnBusiness /></Animated.View>
      <View style={{ gap: 0 }}>
        {stages.map((s, i) => (
          <Animated.View key={s.id} entering={FadeInDown.delay(250 + i * 130).duration(300)} style={{ flexDirection: "row", gap: 14 }}>
            <View style={{ alignItems: "center" }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: i === first ? c.tint : c.cell, borderWidth: i === first ? 0 : 1.5, borderColor: c.tertiaryLabel }}>
                <Text style={{ fontFamily: font.bold, fontSize: 15, color: i === first ? c.onTint : c.secondaryLabel }}>{i + 1}</Text>
              </View>
              {i < stages.length - 1 ? <View style={{ width: 2, height: 14, backgroundColor: c.separator, marginVertical: 3 }} /> : null}
            </View>
            <Text style={[type.headline as any, { flex: 1, paddingTop: 5, color: i === first ? c.label : c.secondaryLabel }]}>{s.title}{i === first ? " · מתחילים כאן" : s.optional ? " · לבחירה" : ""}</Text>
          </Animated.View>
        ))}
      </View>
      {skip ? <Text style={[type.callout as any, { color: c.secondaryLabel }]}>״לבחירה״: שלבים שכנראה כבר מוכרים לך. הם פתוחים, ולא חייבים לעבור בהם.</Text> : null}
    </View>
  );
}

export function Onboarding({ edit }: { edit?: boolean }) {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const saved = path.useStore();
  const who = useUser();
  const [a, setA] = useState<PathAnswers>(saved);
  const [name, setName] = useState(who.name);
  // -1: the welcome; 0-3: the questions; 4: the path is built
  const [step, setStep] = useState(edit ? 0 : -1);
  // nothing is chosen for a new user until they tap
  const [picked, setPicked] = useState<Record<number, boolean>>(edit ? { 0: true, 1: true, 2: true } : {});
  const pick = (patch: Partial<PathAnswers>) => { setA({ ...a, ...patch }); setPicked({ ...picked, [step]: true }); };
  const ready = step === 3 ? a.goal.trim().length > 1 : step < 0 || !!picked[step];
  const close = () => (router.canGoBack() ? router.back() : router.replace("/path"));
  const next = () => {
    if (!ready) return;
    tap();
    if (step === 3) { const clean = { ...a, goal: a.goal.trim() }; setA(clean); path.set(clean); }
    setStep(step + 1);
  };
  const finish = () => {
    if (edit) return close();
    user.set({ onboarded: true, name: name.trim(), sample: false });
  };
  const back = () => (step === 0 && edit ? close() : setStep(step - 1));
  const input = { fontFamily: font.medium, fontSize: 20, lineHeight: 28, color: c.label, textAlign: "right" as const, writingDirection: "rtl" as const, backgroundColor: c.cell, borderRadius: 16, borderWidth: 1, borderColor: c.tertiaryLabel, padding: 16 };

  return (
    <ScrollView key={step} style={{ flex: 1, backgroundColor: c.groupedBackground }} keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ flexGrow: 1, width: "100%", maxWidth: 560, alignSelf: "center", paddingHorizontal: 20, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 28, gap: 24 }}>
      {step >= 0 && step < 4 ? (
        <View style={{ gap: 12 }}>
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>שאלה {step + 1} מתוך 4</Text>
          <View style={{ flexDirection: "row", gap: 5 }}>
            {questions.map((q, i) => <View key={q.title} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= step ? c.tint : c.separator }} />)}
          </View>
        </View>
      ) : null}

      {step < 0 ? (
        <Animated.View entering={FadeIn.duration(300)} style={{ flex: 1, justifyContent: "center", gap: 22 }}>
          <View style={{ gap: 10 }}>
            <Text accessibilityRole="header" style={[type.largeTitle as any, { color: c.label }]}>ברוכים הבאים</Text>
            <Text style={[type.body as any, { color: c.secondaryLabel, lineHeight: 26 }]}>ארבע שאלות קצרות, פחות מדקה, ובסוף מחכה מסלול אישי עם הצעד הראשון להיום.</Text>
          </View>
          <View style={{ gap: 8 }}>
            <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>איך לקרוא לך? (לא חובה)</Text>
            <TextInput value={name} onChangeText={setName} accessibilityLabel="השם שלי" placeholder="שם פרטי" placeholderTextColor={c.tertiaryLabel} style={input} maxLength={30} />
          </View>
        </Animated.View>
      ) : step === 4 ? <Built a={a} name={name.trim()} onDone={finish} edit={edit} /> : (
        <Animated.View entering={FadeInDown.duration(280)} style={{ flex: 1, gap: 20 }}>
          <View style={{ gap: 6 }}>
            <Text accessibilityRole="header" style={[type.largeTitle as any, { color: c.label }]}>{questions[step].title}</Text>
            <Text style={[type.body as any, { color: c.secondaryLabel }]}>{questions[step].line}</Text>
          </View>
          <View style={{ gap: 10 }}>
            {step === 0 ? startOptions.map(o => <Choice key={o.key} text={o.label} line={o.line} on={!!picked[0] && a.start === o.key} onPress={() => pick({ start: o.key })} />)
              : step === 1 ? stuckOptions.map(o => <Choice key={o.key} text={o.label} on={!!picked[1] && a.stuck === o.key} onPress={() => pick({ stuck: o.key })} />)
              : step === 2 ? minuteOptions.map(m => <Choice key={m} text={m === 120 ? "שעתיים ויותר" : perDayText(m)} on={!!picked[2] && a.minutes === m} onPress={() => pick({ minutes: m })} />)
              : (
                <>
                  <TextInput value={a.goal} onChangeText={goal => setA({ ...a, goal })} multiline accessibilityLabel="היעד שלי" maxLength={200}
                    placeholder="למשל: ₪10,000 בחודש, ולעזוב את העבודה עד הקיץ" placeholderTextColor={c.tertiaryLabel} style={[input, { minHeight: 120, textAlignVertical: "top" }]} />
                  <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>אפשר להתחיל מאחד מאלה:</Text>
                  {goalExamples.map(g => (
                    <Press key={g} label={g} onPress={() => setA({ ...a, goal: g })}>
                      <Text style={[type.callout as any, { color: c.label, textDecorationLine: "underline", paddingVertical: 4 }]}>{g}</Text>
                    </Press>
                  ))}
                </>
              )}
          </View>
        </Animated.View>
      )}

      {step < 4 ? (
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {step > 0 || (edit && step === 0) ? <Button outline title={step === 0 ? "ביטול" : "הקודם"} onPress={back} /> : null}
            <View style={{ flex: 1, opacity: ready ? 1 : 0.45 }}><Button title={step < 0 ? "מתחילים" : step === 3 ? "לבנות את המסלול" : "הבא"} onPress={next} /></View>
          </View>
          {step < 0 ? (
            <Press label="לראות דוגמה מלאה" onPress={() => user.set({ onboarded: true, sample: true })} style={{ alignSelf: "center", padding: 8 }}>
              <Text style={[type.callout as any, { color: c.label, textDecorationLine: "underline" }]}>לראות קודם דוגמה מלאה</Text>
            </Press>
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

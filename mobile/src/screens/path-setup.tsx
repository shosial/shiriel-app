// Building the personal path: four short questions, one per screen, in the user's own words first.
// 1. where do you want to get to (free text, with examples to start from)  2. where are you today
// 3. how many hours a week  4. what holds you back. Then a short "building your path" and back to the path.
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { Screen } from "@/components/screen";
import { Press, tap } from "@/components/press";
import { Button, Buttons } from "@/components/form";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { goalExamples, hourOptions, path, todayOptions, usePath, weeksAt, worryOptions } from "@/data/path";
import { stages } from "@/data/journey";

function Choice({ text, on, onPress }: { text: string; on: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Press onPress={onPress} label={text}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 15, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.separator }}>
        <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: on ? 6 : 1.5, borderColor: on ? c.label : c.tertiaryLabel }} />
        <Text style={[type.body as any, { flex: 1, color: c.label, fontFamily: on ? font.bold : font.regular }]}>{text}</Text>
      </View>
    </Press>
  );
}

export function PathSetup() {
  const c = useColors();
  const router = useRouter();
  const saved = usePath();
  const [a, setA] = useState(saved);
  const [step, setStep] = useState(0);
  const [building, setBuilding] = useState(false);
  const steps = ["לאן רוצים להגיע?", "איפה זה עומד היום?", "כמה זמן יש בשבוע?", "מה הכי מאתגר?"];
  const next = () => {
    tap();
    if (step < steps.length - 1) return setStep(step + 1);
    path.set(a);
    setBuilding(true);
    setTimeout(() => router.back(), 1700);
  };

  if (building) {
    return (
      <Screen back title="בונים לך מסלול">
        <Animated.View entering={FadeIn.duration(300)} style={{ paddingHorizontal: 20, gap: 12 }}>
          {[`${stages.length} שלבים, מהיסודות ועד היעד שכתבת`, `${a.hours} שעות בשבוע`, `בערך ${weeksAt(a.hours)} שבועות בקצב הזה`, `דגש מיוחד: ${a.worry}`].map((t, i) => (
            <Animated.Text key={t} entering={FadeInDown.delay(250 + i * 280).duration(360)} style={[type.title3 as any, { color: c.label }]}>{t}</Animated.Text>
          ))}
        </Animated.View>
      </Screen>
    );
  }

  return (
    <Screen back title={steps[step]} subtitle={`שאלה ${step + 1} מתוך ${steps.length}`}>
      <View style={{ flexDirection: "row", gap: 4, marginHorizontal: 20, marginTop: -12 }}>
        {steps.map((_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= step ? c.accent : c.fill }} />)}
      </View>
      <Animated.View key={step} entering={FadeIn.duration(250)} style={{ paddingHorizontal: 20, gap: 14 }}>
        {step === 0 ? (
          <>
            <Text style={[type.callout as any, { color: c.secondaryLabel }]}>במילים שלך. כמה שיותר מדויק: כמה כסף, עד מתי, ומה זה ישנה לך.</Text>
            <TextInput value={a.goal} onChangeText={goal => setA({ ...a, goal })} multiline accessibilityLabel="לאן רוצים להגיע"
              placeholder="למשל: ₪10,000 בחודש מניהול סושיאל, ולעזוב את העבודה עד הקיץ" placeholderTextColor={c.tertiaryLabel}
              style={{ fontFamily: font.display, fontSize: 24, lineHeight: 32, color: c.label, textAlign: "right", writingDirection: "rtl", minHeight: 130, textAlignVertical: "top", borderBottomWidth: 1, borderBottomColor: c.separator, paddingBottom: 10 }} />
            <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>אפשר להתחיל מאחד מאלה:</Text>
            {goalExamples.map(g => (
              <Press key={g} label={g} onPress={() => setA({ ...a, goal: g })}>
                <Text style={[type.callout as any, { color: c.label, textDecorationLine: "underline" }]}>{g}</Text>
              </Press>
            ))}
          </>
        ) : step === 1 ? (
          <View>{todayOptions.map(o => <Choice key={o} text={o} on={a.today === o} onPress={() => setA({ ...a, today: o })} />)}</View>
        ) : step === 2 ? (
          <>
            <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: c.separator }}>
              {hourOptions.map((h, i) => {
                const on = a.hours === h;
                return (
                  <Press key={h} label={`${h} שעות`} onPress={() => setA({ ...a, hours: h })} style={{ flex: 1 }}>
                    <View style={{ alignItems: "center", paddingVertical: 16, backgroundColor: on ? c.label : "transparent", borderStartWidth: i ? StyleSheet.hairlineWidth : 0, borderStartColor: c.separator }}>
                      <Text style={{ fontFamily: font.numLight, fontSize: 34, color: on ? c.groupedBackground : c.label }}>{h}</Text>
                      <Text style={[type.footnote as any, { color: on ? c.groupedBackground : c.secondaryLabel }]}>שעות</Text>
                    </View>
                  </Press>
                );
              })}
            </View>
            <Text style={[type.callout as any, { color: c.secondaryLabel }]}>בקצב של {a.hours} שעות בשבוע, המסלול לוקח בערך {weeksAt(a.hours)} שבועות. אפשר לשנות בכל רגע.</Text>
          </>
        ) : (
          <View>{worryOptions.map(o => <Choice key={o} text={o} on={a.worry === o} onPress={() => setA({ ...a, worry: o })} />)}</View>
        )}
      </Animated.View>
      <Buttons>
        {step ? <Button outline title="הקודם" onPress={() => setStep(step - 1)} /> : null}
        <Button flex title={step < steps.length - 1 ? "הבא" : "לבנות את המסלול"} onPress={next} />
      </Buttons>
    </Screen>
  );
}

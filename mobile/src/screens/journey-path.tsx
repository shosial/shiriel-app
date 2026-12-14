// The journey as a vertical path, like a game map: done stages in solid ink, the current one open with its
// lessons, tasks and milestone, the next ones waiting. A stage outside the user's package shows a lock
// and opens the packages screen.
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { LockChip, two } from "@/components/journey";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { currentStageIndex, stages, type JourneyStep } from "@/data/journey";
import { opens } from "@/data/plans";

const kindLabel: Record<JourneyStep["kind"], string> = { lesson: "שיעור", task: "משימה", milestone: "ציון דרך" };

function Dot({ state }: { state: "done" | "current" | "next" }) {
  const c = useColors();
  if (state === "done") {
    return (
      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c.label, alignItems: "center", justifyContent: "center" }}>
        <Icon sf="checkmark" md="check" size={15} color={c.groupedBackground} weight="bold" />
      </View>
    );
  }
  if (state === "current") {
    return (
      <View style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: c.accent, alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.accent }} />
      </View>
    );
  }
  return <View style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: c.tertiaryLabel }} />;
}

function Steps({ steps }: { steps: JourneyStep[] }) {
  const c = useColors();
  const router = useRouter();
  const nextId = steps.find(s => !s.done)?.id;
  return (
    <Animated.View entering={FadeIn.duration(250)} style={{ marginTop: 10, gap: 2 }}>
      {steps.map(s => {
        const isNext = s.id === nextId;
        const row = (
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10, paddingVertical: 6 }}>
            <Text style={[type.footnote as any, { width: 58, color: isNext ? c.accent : c.secondaryLabel, fontFamily: isNext ? font.bold : font.regular }]}>{kindLabel[s.kind]}</Text>
            <Text style={[type.callout as any, {
              flex: 1, writingDirection: "rtl", color: s.done ? c.tertiaryLabel : c.label,
              fontFamily: isNext ? font.bold : font.regular, textDecorationLine: s.done ? "line-through" : "none",
            }]}>{s.title}</Text>
            {s.minutes ? <Text style={{ fontFamily: font.num, fontSize: 12, color: c.secondaryLabel }}>{s.minutes} דק׳</Text> : null}
          </View>
        );
        return s.lessonId ? (
          <Press key={s.id} role="link" label={s.title} onPress={() => router.push(`/lesson/${s.lessonId}`)}>{row}</Press>
        ) : <View key={s.id}>{row}</View>;
      })}
    </Animated.View>
  );
}

export function JourneyPath() {
  const c = useColors();
  const router = useRouter();
  const [open, setOpen] = useState<string | undefined>(stages[currentStageIndex]?.id);
  return (
    <View style={{ paddingHorizontal: 20 }}>
      {stages.map((s, i) => {
        const state = i < currentStageIndex ? "done" : i === currentStageIndex ? "current" : "next";
        const allowed = opens(s.plan);
        const isOpen = open === s.id && s.steps.length > 0;
        const last = i === stages.length - 1;
        const onPress = () => (!allowed ? router.push("/plans") : setOpen(isOpen ? undefined : s.id));
        return (
          <View key={s.id} style={{ flexDirection: "row", gap: 14 }}>
            <View style={{ alignItems: "center" }}>
              <Dot state={state} />
              {!last ? <View style={{ flex: 1, minHeight: 14, width: state === "done" ? 2 : StyleSheet.hairlineWidth * 2, backgroundColor: state === "done" ? c.label : c.separator, marginVertical: 4 }} /> : null}
            </View>
            <Press onPress={onPress} label={`שלב ${i + 1}: ${s.title}`} style={{ flex: 1, paddingBottom: isOpen ? 22 : 16, opacity: state === "next" ? 0.6 : 1 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", minHeight: 18 }}>
                <Text style={{ fontFamily: font.num, fontSize: 12, color: c.secondaryLabel }}>{two(i + 1)}</Text>
                {!allowed ? <LockChip plan={s.plan} /> : null}
              </View>
              <Text style={{ fontFamily: font.display, fontSize: state === "current" ? 26 : 20, lineHeight: state === "current" ? 32 : 26, color: c.label, writingDirection: "rtl" }}>{s.title}</Text>
              <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{s.promise}</Text>
              {isOpen ? <Steps steps={s.steps} /> : null}
            </Press>
          </View>
        );
      })}
    </View>
  );
}

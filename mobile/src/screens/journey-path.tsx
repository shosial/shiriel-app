// The way as a map with ten stations (24.12.2026): the ones behind are solid, "כאן עכשיו" is open with its steps, and the ones
// ahead say what one leaves them with. A stage outside the user's package shows a lock and opens the packages screen.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter, type Href } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { LockChip } from "@/components/journey";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { stepKind, type JourneyStep } from "@/data/journey";
import { mine, useJourney } from "@/data/mine";
import { useUser } from "@/data/user";
import { minutesText } from "@/data/format";
import { opens } from "@/data/plans";

type State = "done" | "current" | "next";

// a station on the way: done = solid with a check, here = ringed in the accent, ahead = its number
function Station({ state, n }: { state: State; n: number }) {
  const c = useColors();
  const box = { width: 40, height: 40, borderRadius: 20, alignItems: "center" as const, justifyContent: "center" as const };
  if (state === "done") return <View style={[box, { backgroundColor: c.tint }]}><Icon sf="checkmark" md="check" size={19} color={c.onTint} weight="bold" /></View>;
  return (
    <View style={[box, { borderWidth: state === "current" ? 3 : 1.5, borderColor: state === "current" ? c.accent : c.tertiaryLabel, backgroundColor: c.cell }]}>
      <Text style={{ fontFamily: font.bold, fontSize: 17, color: state === "current" ? c.label : c.secondaryLabel }}>{n}</Text>
    </View>
  );
}

function Steps({ steps }: { steps: JourneyStep[] }) {
  const c = useColors();
  const router = useRouter();
  const nextId = steps.find(s => !s.done)?.id;
  const { sample } = useUser();
  return (
    <Animated.View entering={FadeIn.duration(250)} style={{ marginTop: 10, gap: 2 }}>
      {steps.map(s => {
        const isNext = s.id === nextId;
        const row = (
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10, paddingVertical: 6 }}>
            <Text style={[type.footnote as any, { width: 62, color: isNext ? c.label : c.secondaryLabel, fontFamily: isNext ? font.bold : font.regular }]}>{stepKind[s.kind]}</Text>
            <Text style={[type.callout as any, {
              flex: 1, writingDirection: "rtl", color: s.done ? c.tertiaryLabel : c.label,
              fontFamily: isNext ? font.bold : font.regular, textDecorationLine: s.done ? "line-through" : "none",
            }]}>{s.title}</Text>
            {s.minutes ? <Text style={{ fontFamily: font.num, fontSize: 14, color: c.secondaryLabel }}>{minutesText(s.minutes)}</Text> : null}
          </View>
        );
        const why = isNext && s.first ? <Text style={[type.subhead as any, { color: c.secondaryLabel, marginStart: 72, paddingBottom: 8, writingDirection: "rtl" }]}>{s.first}</Text> : null;
        const href = s.lessonId ? `/lesson/${s.lessonId}` as Href : s.href;
        return href ? (
          <Press key={s.id} role="link" label={s.title} onPress={() => router.push(href)}>{row}{why}</Press>
        ) : (
          <View key={s.id}>
            {row}
            {isNext && !sample ? (
              <Press label={`סיימתי: ${s.title}`} onPress={() => mine.stepDone(s.id, s.title)} style={{ alignSelf: "flex-start", marginStart: 68, paddingBottom: 8 }}>
                <Text style={[type.callout as any, { color: c.label, fontFamily: font.bold, textDecorationLine: "underline" }]}>סיימתי</Text>
              </Press>
            ) : null}
          </View>
        );
      })}
    </Animated.View>
  );
}

export function JourneyPath() {
  const c = useColors();
  const router = useRouter();
  const { stages, current } = useJourney();
  const [open, setOpen] = useState<string | undefined>(stages[current]?.id);
  return (
    <View style={{ paddingHorizontal: 20 }}>
      {stages.map((s, i) => {
        const left = s.steps.filter(x => !x.done).length;
        // an optional stage is neither done nor missing: it is open for whoever wants it
        const state: State = !left ? "done" : i === current ? "current" : "next";
        const allowed = opens(s.plan);
        const isOpen = open === s.id;
        const last = i === stages.length - 1;
        const asset = s.steps.filter(x => x.kind === "asset").map(x => x.title).join(", ");
        const note = state === "done" ? "מאחוריך" : i === current ? "כאן עכשיו" : s.optional ? "לבחירה" : undefined;
        return (
          <View key={s.id} style={{ flexDirection: "row", gap: 16 }}>
            <View style={{ alignItems: "center" }}>
              <Station state={state} n={i + 1} />
              {!last ? <View style={{ flex: 1, minHeight: 16, width: 3, borderRadius: 2, backgroundColor: state === "done" ? c.tint : c.separator, marginVertical: 5 }} /> : null}
            </View>
            <View style={{ flex: 1, paddingBottom: isOpen ? 28 : 22 }}>
              <Press onPress={() => (allowed ? setOpen(isOpen ? undefined : s.id) : router.push("/plans"))} label={`תחנה ${i + 1}: ${s.title}${note ? `, ${note}` : ""}`}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 40 }}>
                  <View style={{ flex: 1 }}>
                    {note ? <Text style={[type.subhead as any, { color: i === current ? c.accent : c.secondaryLabel, fontFamily: i === current ? font.bold : font.regular }]}>{note}</Text> : null}
                    <Text style={{ fontFamily: font.display, fontSize: i === current ? 25 : 20, lineHeight: i === current ? 31 : 26, color: c.label, writingDirection: "rtl" }}>{s.title}</Text>
                  </View>
                  {!allowed ? <LockChip plan={s.plan} /> : <Icon sf={isOpen ? "chevron.up" : "chevron.down"} md={isOpen ? "expand_less" : "expand_more"} size={22} color={c.secondaryLabel} />}
                </View>
              </Press>
              {isOpen ? (
                <>
                  <Text style={[type.callout as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{s.promise}</Text>
                  <Text style={[type.callout as any, { color: c.label, writingDirection: "rtl", marginTop: 6 }]}><Text style={{ fontFamily: font.bold }}>בעסק שלך: </Text>{s.own}</Text>
                  <Steps steps={s.steps} />
                </>
              ) : asset ? <Text style={[type.subhead as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{`יוצאים עם: ${asset}`}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

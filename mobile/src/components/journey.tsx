// Small pieces of the journey look: the stage bar, a milestone seal, the week dots and the package lock.
// They draw with plain views and the theme colors, so they follow the light and dark look.
import { View } from "react-native";
import { Text } from "@/components/text";
import Animated, { ZoomIn } from "react-native-reanimated";
import { useColors } from "@/theme/colors";
import { font } from "@/theme/type";
import { Icon } from "./icon";
import { planName, type PlanId } from "@/data/plans";

// the stages as short segments, right to left: done in ink, the current one filled up to its progress in the accent
export function JourneyBar({ count, current, progress }: { count: number; current: number; progress: number }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", gap: 4 }} accessibilityRole="progressbar" accessibilityLabel={`שלב ${current + 1} מתוך ${count}`}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ flex: 1, height: 4, borderRadius: 12, overflow: "hidden", backgroundColor: i < current ? c.tint : c.fill, flexDirection: "row" }}>
          {i === current ? <View style={{ width: `${Math.max(0.08, progress) * 100}%`, backgroundColor: c.accent }} /> : null}
        </View>
      ))}
    </View>
  );
}

// a round seal: earned = solid ink with a thin gold ring inside; next = accent ring; locked = dashed
export function Seal({ mark, state, size = 64, pop }: { mark: string; state: "earned" | "next" | "locked"; size?: number; pop?: boolean }) {
  const c = useColors();
  const earned = state === "earned";
  const body = (
    <View style={{
      width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center",
      backgroundColor: earned ? c.seal : "transparent",
      borderWidth: earned ? 0 : state === "next" ? 1.5 : 1, borderStyle: state === "locked" ? "dashed" : "solid",
      borderColor: state === "next" ? c.accent : c.tertiaryLabel,
    }}>
      {earned ? <View style={{ position: "absolute", top: 4, left: 4, right: 4, bottom: 4, borderRadius: size, borderWidth: 1.5, borderColor: c.heroAccent }} /> : null}
      <Text style={{ fontFamily: font.numLight, fontSize: size * (mark.length > 2 ? 0.32 : 0.4), color: earned ? c.onSeal : state === "next" ? c.accent : c.tertiaryLabel }}>{mark}</Text>
    </View>
  );
  return pop ? <Animated.View entering={ZoomIn.springify().damping(12)}>{body}</Animated.View> : body;
}

// Sunday to Saturday; filled = a day with a step done, ring = today still open
export function WeekDots({ week, today }: { week: boolean[]; today: number }) {
  const c = useColors();
  const days = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
  return (
    <View style={{ flexDirection: "row", gap: 7 }}>
      {days.map((d, i) => (
        <View key={d} style={{ alignItems: "center", gap: 4 }}>
          <View style={{
            width: 9, height: 9, borderRadius: 5,
            backgroundColor: week[i] ? c.tint : "transparent",
            borderWidth: week[i] ? 0 : i === today ? 1.5 : 1, borderColor: i === today ? c.accent : c.tertiaryLabel,
          }} />
          <Text style={{ fontFamily: font.regular, fontSize: 14, color: c.tertiaryLabel }}>{d}</Text>
        </View>
      ))}
    </View>
  );
}

// "in the X package": a quiet pill with a lock, for anything outside the user's package
export function LockChip({ plan }: { plan: PlanId }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, borderWidth: 1, borderColor: c.tertiaryLabel, borderRadius: 14, paddingHorizontal: 9, paddingVertical: 2 }}>
      <Icon sf="lock" md="lock" size={11} color={c.secondaryLabel} />
      <Text style={{ fontFamily: font.medium, fontSize: 14, color: c.secondaryLabel }}>{`ב${planName(plan)}`}</Text>
    </View>
  );
}

export const two = (n: number) => String(n).padStart(2, "0");

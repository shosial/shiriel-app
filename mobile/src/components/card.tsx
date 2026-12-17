// A white card with soft corners and a faint outline (style 2 "airy and soft", 14.12.2026).
// It enters with a short fade-up, staggered by its order, so the screen settles in instead of popping.
import type { ReactNode } from "react";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useColors, lift, heroFill } from "@/theme/colors";

export function Card({ children, order = 0, bg, style }: { children: ReactNode; order?: number; bg?: any; style?: any }) {
  const c = useColors();
  return (
    <Animated.View entering={FadeInDown.duration(380).delay(order * 60)}
      style={[{ marginHorizontal: 20, padding: 18, gap: 12, borderRadius: 18, borderCurve: "continuous", backgroundColor: bg ?? c.cell, borderWidth: bg ? 0 : 1, borderColor: c.separator }, bg ? (bg === c.hero ? heroFill(c) : null) : lift(c), style]}>
      {children}
    </Animated.View>
  );
}

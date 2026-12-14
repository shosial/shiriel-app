// A section block: content under a solid ink rule, like a new section in a magazine (no floating rounded card).
// It enters with a short fade-up, staggered by its order, so the screen settles in instead of popping.
import type { ReactNode } from "react";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useColors } from "@/theme/colors";

export function Card({ children, order = 0, bg, style }: { children: ReactNode; order?: number; bg?: any; style?: any }) {
  const c = useColors();
  return (
    <Animated.View entering={FadeInDown.duration(380).delay(order * 60)}
      style={[{ marginHorizontal: 20, paddingTop: 16, gap: 12, borderTopWidth: 1.5, borderTopColor: c.label }, bg ? { backgroundColor: bg, padding: 18 } : null, style]}>
      {children}
    </Animated.View>
  );
}

// A short, quiet celebration when something is reached (a milestone, a full day). No confetti:
// the seal drops in with a soft spring, one line of praise, and a button to keep going.
import { View } from "react-native";
import { Text } from "@/components/text";
import Animated, { FadeIn, FadeInDown, FadeOut } from "react-native-reanimated";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { Press } from "./press";
import { Seal } from "./journey";

export function Celebrate({ mark, eyebrow, title, line, onClose }: { mark: string; eyebrow: string; title: string; line: string; onClose: () => void }) {
  const c = useColors();
  return (
    <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(200)}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.groupedBackground, alignItems: "center", justifyContent: "center", padding: 32, gap: 22, zIndex: 10 }}
      accessibilityViewIsModal>
      <Seal mark={mark} state="earned" size={120} pop />
      <Animated.View entering={FadeInDown.delay(260).duration(420)} style={{ alignItems: "center", gap: 8 }}>
        <Text style={[type.footnote as any, { color: c.accent, fontFamily: font.bold }]}>{eyebrow}</Text>
        <Text accessibilityRole="header" style={[type.largeTitle as any, { color: c.label, textAlign: "center" }]}>{title}</Text>
        <Text style={[type.callout as any, { color: c.secondaryLabel, textAlign: "center", maxWidth: 300 }]}>{line}</Text>
      </Animated.View>
      <Animated.View entering={FadeIn.delay(600).duration(300)}>
        <Press onPress={onClose} label="[תמשיכי|תמשיך|ממשיכים]">
          <View style={{ backgroundColor: c.label, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 34 }}>
            <Text style={[type.headline as any, { color: c.groupedBackground }]}>[תמשיכי|תמשיך|ממשיכים]</Text>
          </View>
        </Press>
      </Animated.View>
    </Animated.View>
  );
}

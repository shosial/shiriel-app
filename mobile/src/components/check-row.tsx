// One line to tick, used by the ready pieces (components/kit.tsx) and by the weekly sheet (screens/week.tsx).
import { Pressable } from "react-native";
import { Text } from "@/components/text";
import { Icon } from "./icon";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";

export function CheckRow({ text, on, onPress }: { text: string; on: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
      style={{ flexDirection: "row", gap: 12, minHeight: 44, paddingVertical: 11, alignItems: "flex-start" }}>
      <Icon sf={on ? "checkmark.circle.fill" : "circle"} md={on ? "check_circle" : "radio_button_unchecked"} size={22} color={on ? c.accent : c.tertiaryLabel} />
      <Text style={[type.body as any, { flex: 1, color: on ? c.secondaryLabel : c.label, writingDirection: "rtl" }]}>{text}</Text>
    </Pressable>
  );
}

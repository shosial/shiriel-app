// Section tabs like a magazine's contents line: plain words, the chosen one in bold with an ink underline,
// on a hairline rule. (Was the iOS pill control; Shiriel found rounded pills "AI", 14.12.2026.)
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/text";
import { useColors } from "@/theme/colors";
import { font } from "@/theme/type";

export function Segmented<T extends string>({ options, value, onChange }: { options: { key: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", gap: 22, marginHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.separator }} accessibilityRole="tablist">
      {options.map(o => {
        const on = o.key === value;
        return (
          <Pressable key={o.key} onPress={() => onChange(o.key)} accessibilityRole="tab" accessibilityState={{ selected: on }}
            style={{ paddingVertical: 10, marginBottom: -StyleSheet.hairlineWidth, borderBottomWidth: 2, borderBottomColor: on ? c.label : "transparent" }}>
            <Text style={{ fontSize: 15, fontFamily: on ? font.bold : font.regular, color: on ? c.label : c.secondaryLabel }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

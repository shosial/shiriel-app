// iOS-style segmented control.
import { Pressable, Text, View } from "react-native";
import { useColors } from "@/theme/colors";

export function Segmented<T extends string>({ options, value, onChange }: { options: { key: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", backgroundColor: c.fill, borderRadius: 14, borderCurve: "continuous", padding: 2, marginHorizontal: 16 }} accessibilityRole="tablist">
      {options.map(o => {
        const on = o.key === value;
        return (
          <Pressable key={o.key} onPress={() => onChange(o.key)} accessibilityRole="tab" accessibilityState={{ selected: on }}
            style={{ flex: 1, paddingVertical: 8, borderRadius: 11, borderCurve: "continuous", backgroundColor: on ? c.cell : "transparent", boxShadow: on ? "0 2px 6px rgba(60,40,20,0.10)" : undefined }}>
            <Text style={{ textAlign: "center", fontSize: 13, fontWeight: on ? "600" : "500", color: c.label }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

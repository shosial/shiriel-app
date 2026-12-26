// "איך לפנות אליך?": the three forms of address side by side, and under them one sentence that changes with the choice, so the
// difference is heard before it is chosen. Used in the welcome (screens/onboarding.tsx) and in Settings.
import { View } from "react-native";
import { Text } from "@/components/text";
import { Press } from "@/components/press";
import { address, addressOptions, useAddress } from "@/data/address";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";

export function AddressChoice() {
  const c = useColors();
  const form = useAddress();
  return (
    <View style={{ gap: 12 }}>
      <View accessibilityRole="radiogroup" accessibilityLabel="איך לפנות אליך?" style={{ flexDirection: "row", gap: 8 }}>
        {addressOptions.map(o => {
          const on = o.key === form;
          return (
            <Press key={o.key} role="radio" checked={on} label={o.label} onPress={() => address.set({ form: o.key })} style={{ flex: 1 }}>
              <View style={{ alignItems: "center", justifyContent: "center", minHeight: 52, paddingHorizontal: 6, backgroundColor: on ? c.tint : c.cell, borderRadius: 14, borderCurve: "continuous", borderWidth: 1, borderColor: on ? c.tint : c.tertiaryLabel }}>
                <Text style={{ fontFamily: font.bold, fontSize: 16, color: on ? c.onTint : c.label }}>{o.label}</Text>
              </View>
            </Press>
          );
        })}
      </View>
      <Text accessibilityLiveRegion="polite" style={[type.callout as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>
        ״[בחרי משימה אחת להיום, ותתחילי|בחר משימה אחת להיום, ותתחיל|בוחרים משימה אחת להיום, ומתחילים].״
      </Text>
    </View>
  );
}

// Pieces of the financial manager: choosing one of a few, a line of money with its explanation, and the note about unverified numbers.
import type { ReactNode } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { Press } from "./press";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { ltr } from "@/data/format";
import { money } from "@/data/finance";

export const nis = (n: number) => ltr(money(n));

export function Choice<T extends string>({ label, options, value, onChange }: { label?: string; options: { key: T; label: string }[]; value?: T; onChange: (v: T) => void }) {
  const c = useColors();
  return (
    <View style={{ paddingHorizontal: 20, gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {label ? <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{label}</Text> : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {options.map(o => {
          const on = o.key === value;
          return (
            <Press key={o.key} onPress={() => onChange(o.key)} label={on ? `${o.label}, נבחר` : o.label}>
              <View style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 14, borderRadius: 12, borderCurve: "continuous", borderWidth: 1, borderColor: on ? c.tint : c.separator, backgroundColor: on ? c.tint : c.cell }}>
                <Text style={{ fontFamily: on ? font.bold : font.regular, fontSize: 16, color: on ? c.onTint : c.label }}>{o.label}</Text>
              </View>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

// a name, a number, and why it matters, never cut
export function MoneyLine({ title, value, why, strong, children }: { title: string; value: string; why?: string; strong?: boolean; children?: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ paddingVertical: 13, gap: 4 }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 12 }}>
        <Text style={{ flex: 1, fontFamily: strong ? font.bold : font.regular, fontSize: 17, lineHeight: 23, color: c.label, writingDirection: "rtl" }}>{title}</Text>
        <Text selectable style={{ fontFamily: strong ? font.display : font.bold, fontSize: strong ? 21 : 17, lineHeight: strong ? 27 : 23, color: strong && !value.includes("-") ? c.accent : c.label, fontVariant: ["tabular-nums"] }}>{value}</Text>
      </View>
      {why ? <Text style={[type.footnote as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{why}</Text> : null}
      {children}
    </View>
  );
}

export function Notice({ title, children }: { title: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ marginHorizontal: 20, backgroundColor: c.soft, borderRadius: 16, borderCurve: "continuous", padding: 16, gap: 4 }}>
      <Text style={[type.headline as any, { color: c.onSoft }]}>{title}</Text>
      <Text style={[type.callout as any, { color: c.onSoft, writingDirection: "rtl" }]}>{children}</Text>
    </View>
  );
}

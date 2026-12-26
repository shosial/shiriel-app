// Small pieces shared by the studio screens: a chip, a chat bubble, a style-match badge and a 1-5 scale.
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/components/text";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";

export function Chip({ label, on, onPress, strike }: { label: string; on?: boolean; onPress?: () => void; strike?: boolean }) {
  const c = useColors();
  const body = (
    <View style={{ borderRadius: 14, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: on ? c.tint : c.cell, borderWidth: 1, borderColor: on ? c.tint : c.separator }}>
      <Text style={{ fontFamily: font.medium, fontSize: 14, color: on ? c.onTint : c.label, textDecorationLine: strike ? "line-through" : "none" }}>{label}</Text>
    </View>
  );
  return onPress ? <Press onPress={onPress} label={label}>{body}</Press> : body;
}

export function Chips({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 16 }}>{children}</View>;
}

// The studio speaks on one side, the user on the other (like the assistant chat).
export function Bubble({ mine, text, note }: { mine?: boolean; text: string; note?: string }) {
  const c = useColors();
  return (
    <View style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "84%", backgroundColor: mine ? c.cell : c.soft, borderRadius: 10, borderCurve: "continuous", paddingHorizontal: 14, paddingVertical: 10, gap: 4, boxShadow: mine ? c.shadow : undefined }}>
      <Text selectable style={[type.body as any, { color: c.label, writingDirection: "rtl" }]}>{text}</Text>
      {note ? <Text style={[type.caption as any, { color: c.secondaryLabel }]}>{note}</Text> : null}
    </View>
  );
}

// "92% בסגנון שלך": how close a text is to the chosen style profile.
export function Match({ value, small }: { value: number; small?: boolean }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: c.blush, borderRadius: 14, paddingHorizontal: small ? 8 : 10, paddingVertical: small ? 3 : 5, alignSelf: "flex-start" }}>
      <Text style={{ fontFamily: font.numMedium, fontSize: small ? 12 : 13, color: c.blushInk }}>{value}%</Text>
      <Text style={{ fontFamily: font.medium, fontSize: small ? 12 : 13, color: c.blushInk }}>בסגנון</Text>
    </View>
  );
}

// A 1-5 scale between two words ("מקצועי" ... "חם וחברי"): one marker shows where the style sits; tap to move it.
export function ScaleRow({ from, to, value, onChange }: { from: string; to: string; value: number; onChange?: (v: number) => void }) {
  const c = useColors();
  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={[type.subhead as any, { color: value <= 2 ? c.label : c.secondaryLabel, fontFamily: value <= 2 ? font.bold : font.regular }]}>{from}</Text>
        <Text style={[type.subhead as any, { color: value >= 4 ? c.label : c.secondaryLabel, fontFamily: value >= 4 ? font.bold : font.regular }]}>{to}</Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {[1, 2, 3, 4, 5].map(n => (
          <Press key={n} onPress={() => onChange?.(n)} label={`${from} ${n} מתוך 5 ${to}`} style={{ flex: 1 }}>
            <View style={{ height: 22, justifyContent: "center", alignItems: "center" }}>
              <View style={{ position: "absolute", left: 0, right: 0, height: 4, borderRadius: 12, backgroundColor: c.fill }} />
              {n === value ? <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: c.label, borderWidth: 3, borderColor: c.cell }} /> : null}
            </View>
          </Press>
        ))}
      </View>
    </View>
  );
}

// A wide action line between rules: icon, title, one line, arrow.
export function ActionCard({ title, sub, sf, md, onPress, hero }: { title: string; sub: string; sf: string; md: string; onPress: () => void; hero?: boolean }) {
  const c = useColors();
  return (
    <Press onPress={onPress} label={title} style={{ marginHorizontal: 20 }}>
      <View style={{ borderTopWidth: hero ? 1.5 : StyleSheet.hairlineWidth, borderTopColor: hero ? c.label : c.separator, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.separator, paddingVertical: 16, flexDirection: "row", alignItems: "center", gap: 14 }}>
        <Icon sf={sf} md={md} size={24} color={hero ? c.onHero : c.label} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[type.headline as any, { color: c.label }]}>{title}</Text>
          <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{sub}</Text>
        </View>
        <Icon sf="chevron.forward" md="chevron_left" size={14} color={c.tertiaryLabel} weight="semibold" />
      </View>
    </Press>
  );
}

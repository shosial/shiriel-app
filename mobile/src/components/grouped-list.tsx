// An inset grouped list in style 2 "airy and soft" (14.12.2026): a bold header, rows on a white card with
// soft corners and a faint outline, hairlines between rows, and a chevron on rows that open something.
import { Children, isValidElement, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/text";
import { Link, type Href } from "expo-router";
import { useColors, lift, type Tone } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { Icon } from "./icon";

export function Section({ header, footer, children }: { header?: string; footer?: string; children: ReactNode }) {
  const c = useColors();
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={{ paddingHorizontal: 20, gap: 10 }}>
      {header ? <Text style={[type.section as any, { color: c.label, paddingHorizontal: 4 }]}>{header}</Text> : null}
      <View style={{ backgroundColor: c.cell, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, paddingHorizontal: 16, ...lift(c) }}>
        {rows.map((row, i) => (
          <View key={i}>
            {i > 0 && <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.separator }} />}
            {row}
          </View>
        ))}
      </View>
      {footer ? <Text style={[type.footnote as any, { color: c.secondaryLabel, paddingHorizontal: 4 }]}>{footer}</Text> : null}
    </View>
  );
}

type RowProps = {
  title: string;
  subtitle?: string;
  value?: string;
  valueColor?: any;
  sf?: string;
  md?: string;
  iconBg?: any;
  tone?: Tone;
  // a person (lead, client, call): the name in medium weight, a smaller status value, and an optional note under it
  hand?: boolean;
  note?: string;
  href?: Href;
  onPress?: () => void;
  accessory?: ReactNode;
};

export function Row({ title, subtitle, value, valueColor, sf, md, iconBg, hand, note, href, onPress, accessory }: RowProps) {
  const c = useColors();
  const pressable = !!(href || onPress);
  const body = (pressed: boolean) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 44, paddingVertical: subtitle ? 12 : 13, paddingHorizontal: 0, backgroundColor: "transparent", opacity: pressed ? 0.55 : 1 }}>
      {sf && md ? (
        <View style={{ width: 28, alignItems: "center", justifyContent: "center" }}>
          <Icon sf={sf} md={md} size={21} color={iconBg ?? c.label} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[type.body as any, { color: c.label, writingDirection: "rtl" }, hand && { fontFamily: font.medium, fontSize: 17, lineHeight: 23 }]} numberOfLines={3}>{title}</Text>
        {subtitle ? <Text style={[type.subhead as any, { color: c.secondaryLabel, writingDirection: "rtl" }]} numberOfLines={4}>{subtitle}</Text> : null}
        {note ? <Text style={{ fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: c.label, writingDirection: "rtl" }} numberOfLines={2}>{note}</Text> : null}
      </View>
      {value ? <Text selectable style={[type.body as any, { color: valueColor ?? c.secondaryLabel, fontVariant: ["tabular-nums"], writingDirection: "rtl" }, hand && { fontFamily: font.medium, fontSize: 15 }]}>{value}</Text> : null}
      {accessory}
      {pressable ? <Icon sf="chevron.forward" md="chevron_left" size={14} color={c.tertiaryLabel} weight="semibold" /> : null}
    </View>
  );
  if (href) {
    return (
      <Link href={href} asChild>
        <Pressable accessibilityRole="link">{({ pressed }) => body(pressed)}</Pressable>
      </Link>
    );
  }
  if (onPress) return <Pressable accessibilityRole="button" onPress={onPress}>{({ pressed }) => body(pressed)}</Pressable>;
  return body(false);
}

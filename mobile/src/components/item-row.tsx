// One item of the library: the cover on the side, the kind in the accent, the title in the serif, length and level,
// a bookmark, and a lock chip when it is outside the user's package. Rows are divided by hairline rules.
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/components/text";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Press } from "./press";
import { Icon } from "./icon";
import { LockChip } from "./journey";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { kindLabel, toggleSaved, type Item } from "@/data/library";
import { minutesText } from "@/data/format";
import { opens } from "@/data/plans";

export function ItemRow({ item, first }: { item: Item; first?: boolean }) {
  const c = useColors();
  const router = useRouter();
  const [saved, setSaved] = useState(!!item.saved);
  const allowed = opens(item.plan);
  const open = () => router.push(!allowed ? "/plans" : item.guideId ? `/guide/${item.guideId}` : item.lessonId ? `/lesson/${item.lessonId}` : "/learn");
  return (
    <View style={{ flexDirection: "row", gap: 14, paddingVertical: 16, borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.separator }}>
      <Press role="link" label={item.title} onPress={open} style={{ flex: 1, flexDirection: "row", gap: 14 }}>
        <Image source={item.cover} style={{ width: 92, height: 115, borderRadius: 12, opacity: allowed ? 1 : 0.55 }} contentFit="cover" accessibilityIgnoresInvertColors />
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text style={{ fontFamily: font.bold, fontSize: 14, color: c.secondaryLabel }}>{kindLabel[item.kind]}</Text>
            {!allowed ? <LockChip plan={item.plan} /> : null}
          </View>
          <Text style={{ fontFamily: font.display, fontSize: 19, lineHeight: 24, color: c.label, writingDirection: "rtl" }} numberOfLines={2}>{item.title}</Text>
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]} numberOfLines={2}>{item.line}</Text>
          <Text style={{ fontFamily: font.regular, fontSize: 14, color: c.secondaryLabel, marginTop: 2 }}>
            {minutesText(item.minutes)} · {item.level}{item.done ? " · הושלם" : item.progress ? ` · ${Math.round(item.progress * 100)}%` : ""}
          </Text>
        </View>
      </Press>
      <Press label={saved ? "הסרה מהשמורים" : "שמירה"} onPress={() => { setSaved(!saved); toggleSaved(item.id); }}>
        <Icon sf={saved ? "bookmark.fill" : "bookmark"} md="bookmark" size={20} color={saved ? c.label : c.tertiaryLabel} />
      </Press>
    </View>
  );
}

// "ספרייה": every course, guide, workshop and template in one place. Filter by kind (plain words with an ink
// underline), search, then "recommended for you" with covers. Items outside the package show a lock.
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/icon";
import { ItemRow } from "@/components/item-row";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { items, kindLabel, libraryCount, type Kind } from "@/data/library";

const filters: { key: Kind | "all"; label: string }[] = [
  { key: "all", label: "הכול" }, ...(Object.keys(kindLabel) as Kind[]).map(k => ({ key: k, label: kindLabel[k] === "תבנית" ? "תבניות" : kindLabel[k] === "סדנה" ? "סדנאות" : kindLabel[k] === "מדריך" ? "מדריכים" : "קורסים" })),
];

export function Library() {
  const c = useColors();
  const [kind, setKind] = useState<Kind | "all">("all");
  const [q, setQ] = useState("");
  const shown = items.filter(i => (kind === "all" || i.kind === kind) && (!q.trim() || (i.title + i.line).includes(q.trim())));
  return (
    <Screen tab title="ספרייה" subtitle={`הקורסים, המדריכים, הסדנאות והתבניות, במקום אחד · ${libraryCount} פריטים`}>
      <View style={{ gap: 14 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 22 }}
          style={{ borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.separator, marginHorizontal: 0 }}>
          {filters.map(f => {
            const on = f.key === kind;
            return (
              <Text key={f.key} onPress={() => setKind(f.key)} accessibilityRole="tab" accessibilityState={{ selected: on }}
                style={{ paddingVertical: 10, fontSize: 15, fontFamily: on ? font.bold : font.regular, color: on ? c.label : c.secondaryLabel, borderBottomWidth: 2, borderBottomColor: on ? c.label : "transparent" }}>
                {f.label}
              </Text>
            );
          })}
        </ScrollView>
        <View style={{ marginHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, borderBottomColor: c.separator, paddingVertical: 8 }}>
          <Icon sf="magnifyingglass" md="search" size={18} color={c.secondaryLabel} />
          <TextInput value={q} onChangeText={setQ} placeholder="חיפוש בספרייה" placeholderTextColor={c.tertiaryLabel} accessibilityLabel="חיפוש בספרייה"
            style={{ flex: 1, fontSize: 17, fontFamily: font.regular, color: c.label, textAlign: "right", padding: 0 }} />
        </View>
      </View>
      <View style={{ paddingHorizontal: 20, gap: 4 }}>
        <Text style={[type.section as any, { color: c.label, paddingBottom: 6 }]}>{q.trim() ? "תוצאות" : "מומלץ בשבילך"}</Text>
        <View style={{ backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, paddingHorizontal: 14 }}>
          {shown.map((i, n) => <ItemRow key={i.id} item={i} first={n === 0} />)}
          {!shown.length ? <Text style={[type.callout as any, { color: c.secondaryLabel, paddingVertical: 20 }]}>לא מצאנו. אפשר לשאול את העוזר.</Text> : null}
        </View>
      </View>
    </Screen>
  );
}

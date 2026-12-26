// What came out of one talk: several pieces in different formats, each written in the chosen style.
// The same talk can be rewritten for a client's style, or asked for more pieces later.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { Segmented } from "@/components/segmented";
import { Button, Buttons, Done } from "@/components/form";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { pieces, styles, talk, type Piece } from "@/data/studio";
import { Match } from "./parts";

const kindIcon: Record<Piece["kind"], [string, string]> = {
  "ריל": ["play.rectangle", "smart_display"],
  "קרוסלה": ["square.on.square", "filter_none"],
  "סטורי": ["circle.dashed", "motion_photos_on"],
  "פוסט": ["text.alignright", "article"],
};

function PieceCard({ p, onPress }: { p: Piece; onPress: () => void }) {
  const c = useColors();
  const [sf, md] = kindIcon[p.kind];
  return (
    <Press onPress={onPress} label={p.title} style={{ marginHorizontal: 20 }}>
      <View style={{ backgroundColor: c.cell, borderRadius: 14, borderCurve: "continuous", padding: 18, gap: 10, boxShadow: c.shadow }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Icon sf={sf} md={md} size={18} color={c.secondaryLabel} />
          <Text style={[type.footnote as any, { color: c.secondaryLabel, fontFamily: font.bold, flex: 1 }]}>{p.kind}</Text>
          <Match value={p.match} small />
        </View>
        <Text style={{ fontFamily: font.bold, fontSize: 20, lineHeight: 27, color: c.label, writingDirection: "rtl" }}>"{p.hook}"</Text>
        <Text numberOfLines={2} style={[type.subhead as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{p.lines.slice(1).join(" ")}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={[type.subhead as any, { color: c.label, fontFamily: font.medium }]}>לפתוח ולערוך</Text>
          <Icon sf="arrow.left" md="arrow_back" size={16} color={c.label} />
        </View>
      </View>
    </Press>
  );
}

export function Results() {
  const c = useColors();
  const router = useRouter();
  const [style, setStyle] = useState(styles[0].id);
  const [done, setDone] = useState<string>();
  return (
    <Screen back example title="התכנים מהשיחה" subtitle={`${talk.flow} · ${talk.date} · ${talk.duration} דקות`}>
      <View style={{ gap: 8 }}>
        <Text style={[type.footnote as any, { color: c.secondaryLabel, paddingHorizontal: 20 }]}>נכתב בסגנון של</Text>
        <Segmented value={style} onChange={v => { setStyle(v); setDone(v === "me" ? undefined : "הכל נכתב מחדש בסגנון של יואב, לעמוד של החנות"); }}
          options={styles.map(s => ({ key: s.id, label: s.id === "me" ? "העסק שלי" : "יואב (לקוח)" }))} />
        <Done text={done} />
      </View>

      <Press onPress={() => router.push("/studio/video/r1")} label="3 סרטונים ערוכים" style={{ marginHorizontal: 20 }}>
        <View style={{ backgroundColor: c.tint, borderRadius: 14, borderCurve: "continuous", padding: 18, flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View style={{ flexDirection: "row", gap: 4 }}>
            {["#2f2721", "#6b5444", "#a5694f"].map(t => <View key={t} style={{ width: 22, height: 38, borderRadius: 5, backgroundColor: t, borderWidth: 1, borderColor: c.onTint }} />)}
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[type.headline as any, { color: c.onTint }]}>3 סרטונים ערוכים מוכנים</Text>
            <Text style={[type.subhead as any, { color: c.onTint, opacity: 0.7 }]}>מלאה 0:32 · קצרה 0:18 · ויראלית 0:12</Text>
          </View>
          <Icon sf="chevron.forward" md="chevron_left" size={14} color={c.onTint} weight="semibold" />
        </View>
      </Press>

      {pieces.map(p => <PieceCard key={p.id} p={p} onPress={() => router.push(`/studio/piece/${p.id}`)} />)}

      <Buttons>
        <Button flex outline title="עוד תכנים מהשיחה" sf="plus" md="add" onPress={() => setDone("עוד 3 רעיונות נוספו למחברת")} />
        <Button flex outline title="להמשיך לדבר" sf="mic" md="mic" onPress={() => router.push({ pathname: "/studio/talk", params: { flow: talk.flow } })} />
      </Buttons>
      <View style={{ marginHorizontal: 20, flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
        <Icon sf="checkmark.circle" md="check_circle" size={16} color={c.green} />
        <Text style={[type.footnote as any, { color: c.secondaryLabel, flex: 1 }]}>הכל במילים שאמרת. הסטודיו רק מסדר, מקצר ומתאים לפורמט, ולא ממציא עובדות.</Text>
      </View>
    </Screen>
  );
}

// "ציוני דרך": the seals earned on the way, with the date, and the next ones waiting (the closest one in the accent).
// Tapping an earned seal shows its celebration again.
import { useState } from "react";
import { Text, View } from "react-native";
import { Screen } from "@/components/screen";
import { Press } from "@/components/press";
import { Seal } from "@/components/journey";
import { Celebrate } from "@/components/celebrate";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { milestones, type Milestone } from "@/data/journey";

export function Milestones() {
  const c = useColors();
  const [show, setShow] = useState<Milestone>();
  const earned = milestones.filter(m => m.date).length;
  const nextId = milestones.find(m => !m.date)?.id;
  return (
    <View style={{ flex: 1 }}>
      <Screen back title="ציוני דרך" subtitle={`${earned} מתוך ${milestones.length}. כל אחד מהם קרה באמת, בזכותך.`}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 12, rowGap: 26 }}>
          {milestones.map(m => {
            const state = m.date ? "earned" : m.id === nextId ? "next" : "locked";
            return (
              <Press key={m.id} label={m.title} onPress={m.date ? () => setShow(m) : undefined} style={{ width: "33.33%", alignItems: "center", gap: 8, paddingHorizontal: 6 }}>
                <Seal mark={m.mark} state={state} size={78} />
                <View style={{ alignItems: "center", gap: 1 }}>
                  <Text style={[type.subhead as any, { color: state === "locked" ? c.secondaryLabel : c.label, textAlign: "center", fontFamily: font.medium }]}>{m.title}</Text>
                  <Text style={[type.caption as any, { color: state === "next" ? c.accent : c.secondaryLabel, textAlign: "center" }]}>{m.date ?? m.hint}</Text>
                </View>
              </Press>
            );
          })}
        </View>
      </Screen>
      {show ? <Celebrate mark={show.mark} eyebrow={`ציון דרך · ${show.date}`} title={show.title} line={`${show.hint}. זה כבר שלך, ואף אחד לא לוקח את זה.`} onClose={() => setShow(undefined)} /> : null}
    </View>
  );
}

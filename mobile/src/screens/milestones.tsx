// "ציוני דרך": the seals earned on the way, with the date, and the next ones waiting (the closest one in the accent).
// Tapping an earned seal shows its celebration again.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { Screen } from "@/components/screen";
import { Press } from "@/components/press";
import { Seal } from "@/components/journey";
import { Celebrate } from "@/components/celebrate";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import type { Milestone } from "@/data/journey";
import { Section, Row } from "@/components/grouped-list";
import { useJourney, useWins } from "@/data/mine";
import { useUser } from "@/data/user";

export function Milestones() {
  const c = useColors();
  const [show, setShow] = useState<Milestone>();
  const { milestones } = useJourney();
  const { wins, thisWeek } = useWins();
  const { sample } = useUser();
  const earned = milestones.filter(m => m.date).length;
  const nextId = milestones.find(m => !m.date)?.id;
  return (
    <View style={{ flex: 1 }}>
      <Screen back title="ציוני דרך" subtitle={earned ? `${earned} מתוך ${milestones.length}` : "כל ציון דרך נפתח מצעד אחד קטן. הראשון: [שלחי|שלח|לשלוח] הודעה לעסק אחד."}>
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
        {!sample ? (
          <Section header="ניצחונות קטנים" footer={wins.length ? undefined : "כל שיעור, הודעה ותרגיל שמסיימים נרשם כאן, כדי שבשבוע קשה יהיה על מה להסתכל."}>
            <Row title={wins.length ? (thisWeek === 1 ? "ניצחון אחד השבוע" : `${thisWeek} ניצחונות השבוע`) : "הראשון מחכה בבית"} href={wins.length ? undefined : "/"} />
            {wins.slice(0, 8).map((w, i) => <Row key={i} title={w.text} value={w.date.split("-").reverse().slice(0, 2).join(".")} />)}
          </Section>
        ) : null}
      </Screen>
      {show ? <Celebrate mark={show.mark} eyebrow={`ציון דרך · ${show.date}`} title={show.title} line={show.hint} onClose={() => setShow(undefined)} /> : null}
    </View>
  );
}

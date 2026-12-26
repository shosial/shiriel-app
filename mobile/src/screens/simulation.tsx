// A first diagnosis talk with a business owner (data/practice.ts): choose what to say, read the answer, and see at the end
// which of the five facts were found. Then the diagnosis goes into the portfolio in the student's own words.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Screen } from "@/components/screen";
import { Button, Buttons } from "@/components/form";
import { Icon } from "@/components/icon";
import { tap } from "@/components/press";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { factLabel, simulation as sim, type Fact, type Round } from "@/data/practice";
import { mine } from "@/data/mine";
import { outOf } from "@/data/format";
import { Option } from "./practice";

function Bubble({ me, text }: { me?: boolean; text: string }) {
  const c = useColors();
  return (
    <View style={{ alignSelf: me ? "flex-start" : "flex-end", maxWidth: "86%", backgroundColor: me ? c.tint : c.cell, borderRadius: 16, borderCurve: "continuous", borderWidth: me ? 0 : 1, borderColor: c.separator, paddingHorizontal: 14, paddingVertical: 10 }}>
      <Text style={[type.body as any, { color: me ? c.onTint : c.label, writingDirection: "rtl" }]}>{text}</Text>
    </View>
  );
}

export function Simulation() {
  const c = useColors();
  const router = useRouter();
  const [picks, setPicks] = useState<Round["options"]>([]);
  const over = picks.length >= sim.rounds.length;
  const found = new Set(picks.map(p => p.fact).filter(Boolean) as Fact[]);
  const choose = (o: Round["options"][number]) => {
    tap();
    setPicks([...picks, o]);
    if (picks.length === sim.rounds.length - 1) mine.practiceDone("talk", "שיחת אבחון");
  };
  return (
    <Screen back title="שיחת אבחון" subtitle={sim.owner}>
      <Text style={[type.callout as any, { color: c.secondaryLabel, paddingHorizontal: 20, marginTop: -12, lineHeight: 24 }]}>{sim.intro}</Text>
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        <Bubble text={sim.open} />
        {picks.map((p, i) => (
          <Animated.View key={i} entering={FadeInDown.duration(280)} style={{ gap: 10 }}>
            <Bubble me text={p.say} />
            <Bubble text={p.reply} />
            <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", paddingHorizontal: 4 }}>
              <Icon sf={p.fact ? "checkmark.circle" : "lightbulb"} md={p.fact ? "check_circle" : "lightbulb"} size={20} color={p.fact ? c.green : c.orange} />
              <Text style={[type.subhead as any, { color: c.secondaryLabel, flex: 1, writingDirection: "rtl" }]}>{p.note}</Text>
            </View>
          </Animated.View>
        ))}
      </View>
      {!over ? (
        <View style={{ paddingHorizontal: 20, gap: 10 }}>
          <Text style={[type.headline as any, { color: c.label }]}>מה אומרים עכשיו? <Text style={{ fontFamily: font.regular, color: c.secondaryLabel }}>({outOf(picks.length + 1, sim.rounds.length)})</Text></Text>
          {sim.rounds[picks.length].options.map(o => <Option key={o.say} text={o.say} onPress={() => choose(o)} />)}
        </View>
      ) : (
        <Animated.View entering={FadeInDown.duration(320)} style={{ gap: 20 }}>
          <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 20, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 20, gap: 12 }}>
            <Text style={[type.title3 as any, { color: c.label }]}>{found.size === 5 ? "אבחון מלא, בלי למכור כלום" : `גילית ${outOf(found.size, 5)} דברים`}</Text>
            {(Object.keys(factLabel) as Fact[]).map(f => (
              <View key={f} style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                <Icon sf={found.has(f) ? "checkmark.circle.fill" : "circle"} md={found.has(f) ? "check_circle" : "radio_button_unchecked"} size={22} color={found.has(f) ? c.green : c.tertiaryLabel} />
                <Text style={[type.body as any, { color: found.has(f) ? c.label : c.secondaryLabel, flex: 1 }]}>{factLabel[f]}</Text>
              </View>
            ))}
            <Text style={[type.callout as any, { color: c.secondaryLabel, lineHeight: 24 }]}>{found.has("stuck") ? "גיל ביקש פוסטים. מה שהוא צריך קודם הוא תשובה מהירה למי שכבר פונה. את זה רואה רק מי ששואל." : "נשאר לגלות איפה הכסף נתקע. שווה לנסות שוב, ולשאול מה קורה אחרי שמישהי פונה."}</Text>
          </View>
          <Buttons>
            <Button flex title="לאבחן את העסק שלי" onPress={() => router.push("/asset/diagnosis")} />
            <Button outline title="עוד פעם" onPress={() => setPicks([])} />
          </Buttons>
        </Animated.View>
      )}
    </Screen>
  );
}

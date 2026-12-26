// The talk: the studio asks one short question at a time, like a friend who is curious about the business,
// and follows up on what was said. The answer is recorded (voice or face) or typed, and shows as text.
// Demo: each tap on the record button "answers" with the sample transcript.
import { useState } from "react";
import { View } from "react-native";
import { Text, TextInput } from "@/components/text";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { Button, Buttons, Note } from "@/components/form";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { talk, type TalkMode } from "@/data/studio";
import { Bubble } from "./parts";

const two = (n: number) => String(n).padStart(2, "0");

export function Talk() {
  const c = useColors();
  const router = useRouter();
  const { flow, mode = "voice" } = useLocalSearchParams<{ flow?: string; mode?: TalkMode }>();
  const [answered, setAnswered] = useState(0);
  const [making, setMaking] = useState(false);
  const total = talk.turns.length;
  const finished = answered >= total;
  const shown = talk.turns.slice(0, Math.min(answered + 1, total));

  const answer = () => setAnswered(n => Math.min(n + 1, total));
  const finish = () => {
    setMaking(true);
    setTimeout(() => router.replace("/studio/results"), 1400);
  };

  return (
    <Screen back example title={flow ?? talk.flow} subtitle={mode === "video" ? "[צלמי|צלם|מצלמים] תוך כדי. אפשר להסתכל על השאלה ולא על המצלמה." : mode === "text" ? "[כתבי|כתוב|כותבים] כמו בוואטסאפ. לא צריך לנסח יפה." : "רק קול. אין מצלמה, אין עריכה, רק לדבר."}>
      <View style={{ paddingHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={{ flex: 1, flexDirection: "row", gap: 4 }}>
          {talk.turns.map((_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 12, backgroundColor: i < answered ? c.accent : c.fill }} />)}
        </View>
        <Text style={{ fontFamily: font.num, fontSize: 14, color: c.secondaryLabel }}>{two(Math.min(answered + 1, total))} / {two(total)}</Text>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 10 }}>
        {shown.map((t, i) => (
          <Animated.View key={i} entering={FadeInDown.duration(320)} style={{ gap: 10 }}>
            <Bubble text={t.q} />
            {i < answered ? <Bubble mine text={t.a} note={mode === "text" ? undefined : "תמלול אוטומטי · אפשר לתקן"} /> : null}
          </Animated.View>
        ))}
      </View>

      {!finished ? (
        mode === "text" ? (
          <View style={{ marginHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: c.cell, borderRadius: 14, paddingStart: 16, paddingEnd: 6, paddingVertical: 6 }}>
            <TextInput placeholder="לכתוב תשובה" placeholderTextColor={c.tertiaryLabel} onSubmitEditing={answer} accessibilityLabel="תשובה"
              style={{ flex: 1, fontSize: 17, color: c.label, textAlign: "right", paddingVertical: 6, fontFamily: font.regular }} />
            <Press onPress={answer} label="שליחה">
              <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c.tint, alignItems: "center", justifyContent: "center" }}>
                <Icon sf="arrow.up" md="arrow_upward" size={18} color={c.onTint} weight="bold" />
              </View>
            </Press>
          </View>
        ) : (
          <View style={{ alignItems: "center", gap: 10 }}>
            <Press onPress={answer} label="לענות">
              <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: c.accent, alignItems: "center", justifyContent: "center", boxShadow: "0 6px 18px rgba(22,20,18,0.18)" }}>
                <Icon sf={mode === "video" ? "video.fill" : "mic.fill"} md={mode === "video" ? "videocam" : "mic"} size={34} color={c.onAccent} />
              </View>
            </Press>
            <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>[לחצי|לחץ|לוחצים], [תדברי|תדבר|מדברים], [ולחצי|ולחץ|ולוחצים] שוב כשמסיימים</Text>
          </View>
        )
      ) : (
        <View style={{ gap: 12 }}>
          <View style={{ marginHorizontal: 20, backgroundColor: c.soft, borderRadius: 14, padding: 18, gap: 6 }}>
            <Text style={[type.headline as any, { color: c.onSoft }]}>{making ? "כותבים לך את התכנים…" : "איזה סיפור. יש פה חומר לשבוע שלם."}</Text>
            <Text style={[type.subhead as any, { color: c.onSoft, opacity: 0.7 }]}>{making ? "ריל, קרוסלה, סטורי ופוסט, בסגנון של \"העסק שלי\"." : `${talk.duration} דקות, 5 תשובות. אפשר לסגור את האפליקציה, נשלח התראה כשמוכן.`}</Text>
          </View>
          {!making ? (
            <Buttons>
              <Button flex title="להכין תכנים" sf="square.and.pencil" md="edit_note" onPress={finish} />
              <Button outline title="עוד שאלה" onPress={() => setAnswered(total - 1)} />
            </Buttons>
          ) : null}
        </View>
      )}

      <Note>לא חייבים לנסח יפה. [תספרי|תספר|מספרים] כמו לחבר, והסטודיו מסדר את זה לתוכן.</Note>
    </Screen>
  );
}

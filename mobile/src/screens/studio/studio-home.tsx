// The content studio: talk for a few minutes, get reels, carousels, stories and posts, already in your style.
// Pick how to talk (voice, with face, or in writing), pick a flow (or spin for a topic), and go.
// Earlier talks stay in "the notebook" and can be continued, so one good story gives content for weeks.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Segmented } from "@/components/segmented";
import { Button, Buttons, Note } from "@/components/form";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { flows, styles, talk, wheelTopics, type TalkMode } from "@/data/studio";
import { ActionCard, Match } from "./parts";

const modeNote: Record<TalkMode, string> = {
  voice: "רק קול, בלי מצלמה. [תניחי את הטלפון ותדברי|תניח את הטלפון ותדבר|מניחים את הטלפון ומדברים], כמו הודעה קולית לחבר.",
  video: "עם פנים. הסטודיו מצלם תוך כדי, וחותכים מזה סרטונים אחר כך.",
  text: "בכתיבה, כשאי אפשר לדבר (בתחבורה ציבורית, בעבודה).",
};

export function StudioHome() {
  const c = useColors();
  const router = useRouter();
  const [mode, setMode] = useState<TalkMode>("voice");
  const [topic, setTopic] = useState<string>();
  const spin = () => setTopic(t => {
    const rest = wheelTopics.filter(x => x !== t);
    return rest[Math.floor(Math.random() * rest.length)];
  });
  const start = (flow: string) => router.push({ pathname: "/studio/talk", params: { flow, mode } });
  const me = styles[0];

  return (
    <Screen back example title="סטודיו תוכן" subtitle="[תדברי|תדבר|מדברים] כמה דקות, יוצאים עם תוכן לשבוע. במילים שלך, בסגנון שלך.">
      <View style={{ marginHorizontal: 20, backgroundColor: c.soft, borderRadius: 14, borderCurve: "continuous", padding: 22, gap: 14 }}>
        <Text style={[type.footnote as any, { color: c.secondaryLabel, fontFamily: font.bold }]}>איך זה עובד</Text>
        {[["01", "[תדברי|תדבר|מדברים] 3 עד 7 דקות. הסטודיו שואל, [תעני|תענה|עונים] במילים שלך."], ["02", "מקבלים ריל, קרוסלה, סטורי ופוסט מהשיחה."], ["03", "[תתקני|תתקן|מתקנים] בצ'אט או ביד, והכל נכתב בסגנון שלך."], ["04", "[שלחי|שלח|שולחים] ללוח התוכן, לגאנט או ללקוח לאישור."]].map(([n, t]) => (
          <View key={n} style={{ flexDirection: "row", gap: 14 }}>
            <Text style={{ fontFamily: font.numMedium, fontSize: 15, lineHeight: 23, color: c.secondaryLabel, width: 22 }}>{n}</Text>
            <Text style={[type.body as any, { color: c.onSoft, flex: 1 }]}>{t}</Text>
          </View>
        ))}
      </View>

      <View style={{ gap: 10 }}>
        <Text style={[type.headline as any, { color: c.label, fontFamily: font.display, fontSize: 21, paddingHorizontal: 20 }]}>איך מדברים היום?</Text>
        <Segmented<TalkMode> value={mode} onChange={setMode} options={[{ key: "voice", label: "קול בלבד" }, { key: "video", label: "עם פנים" }, { key: "text", label: "בכתיבה" }]} />
        <Text style={[type.footnote as any, { color: c.secondaryLabel, paddingHorizontal: 20 }]}>{modeNote[mode]}</Text>
      </View>

      <Section header="על מה מדברים?" footer="כל מסלול הוא כמה שאלות קצרות. אפשר לעצור באמצע ולהמשיך אחר כך.">
        {flows.map(f => <Row key={f.id} title={f.title} subtitle={`${f.sub} · כ-${f.minutes} דקות`} sf={f.sf} md={f.md} onPress={() => start(f.title)} />)}
      </Section>

      <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 14, borderCurve: "continuous", padding: 18, gap: 12, boxShadow: c.shadow }}>
        <Text style={[type.headline as any, { color: c.label }]}>אין רעיון? גלגל נושאים</Text>
        <Text style={{ fontFamily: font.bold, fontSize: 22, lineHeight: 30, color: topic ? c.label : c.tertiaryLabel, writingDirection: "rtl" }}>{topic ?? "[לחצי|לחץ|לוחצים], ומקבלים נושא לשיחה"}</Text>
        <Buttons>
          <Button outline title={topic ? "עוד אחד" : "לסובב"} sf="shuffle" md="shuffle" onPress={spin} />
          {topic ? <Button title="לדבר על זה" sf="mic" md="mic" onPress={() => start(topic)} /> : null}
        </Buttons>
      </View>

      <Section header="המחברת" footer="שיחה טובה ממשיכה לתת: אפשר לחזור אליה ולבקש עוד תכנים, או להמשיך לדבר מאיפה שעצרנו.">
        <Row title={`${talk.flow}: יואב, חנות אופניים`} subtitle={`${talk.date} · ${talk.duration} דקות · 4 תכנים`} sf="book.closed" md="menu_book" href="/studio/results" />
        <Row title="למה התחלתי לעבוד בשיווק" subtitle="1.12 · 6:10 דקות · 5 תכנים, 3 עלו" sf="book.closed" md="menu_book" href="/studio/results" />
      </Section>

      <View style={{ gap: 10 }}>
        <ActionCard hero title="הסגנון שלי" sub={`נלמד מ${me.learnedFrom}`} sf="textformat" md="text_fields" onPress={() => router.push("/style")} />
        <View style={{ paddingHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Match value={me.match} small />
          <Text style={[type.footnote as any, { color: c.secondaryLabel, flex: 1 }]}>ככל שמתקנים יותר, הסטודיו כותב יותר כמוך.</Text>
        </View>
      </View>

      <Note>הסטודיו לא מפרסם כלום בשמך. התכנים נשמרים אצלך, ועולים רק כשמחליטים.</Note>
    </Screen>
  );
}

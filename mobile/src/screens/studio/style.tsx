// "הסגנון שלי": the style profile the studio writes with. One for the user's own business, and one per client.
// It learns from posts the user pastes, from talks in the studio, and from every fix made by hand.
// Everything it learned is shown in plain words and can be changed: tone scales, words to use and to avoid,
// how posts open and close, emoji, and the video look (font, captions, colors, pace).
// "Try it": paste any text and get it back in this style, with the reason for each change.
import { useState } from "react";
import { View } from "react-native";
import { Text, TextInput } from "@/components/text";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Segmented } from "@/components/segmented";
import { Button, Buttons, Done, Note } from "@/components/form";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { styleRewrite, styles } from "@/data/studio";
import { Chip, Chips, Match, ScaleRow } from "./parts";

function Header({ text }: { text: string }) {
  const c = useColors();
  return <Text style={[type.headline as any, { color: c.label, fontFamily: font.display, fontSize: 21, paddingHorizontal: 20 }]}>{text}</Text>;
}

export function StyleScreen() {
  const c = useColors();
  const [id, setId] = useState(styles[0].id);
  const s = styles.find(x => x.id === id)!;
  const [scales, setScales] = useState(s.scales);
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<string>();
  const pick = (v: string) => { setId(v); setScales(styles.find(x => x.id === v)!.scales); setTried(false); setDone(undefined); };

  return (
    <Screen back example title="הסגנון שלי" subtitle="איך התוכן שלך נשמע ונראה. הסטודיו כותב לפי זה, ולומד מכל תיקון.">
      <Segmented value={id} onChange={pick} options={[...styles.map(x => ({ key: x.id, label: x.id === "me" ? "העסק שלי" : "יואב (לקוח)" }))]} />

      <View style={{ marginHorizontal: 20, backgroundColor: c.soft, borderRadius: 14, borderCurve: "continuous", padding: 20, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ fontFamily: font.display, fontSize: 25, color: c.onSoft }}>{s.name}</Text>
          <Match value={s.match} />
        </View>
        <Text style={[type.subhead as any, { color: c.onSoft, opacity: 0.7 }]}>נלמד מ{s.learnedFrom}.</Text>
        <Buttons>
          <Button title="ללמד עוד" sf="plus" md="add" onPress={() => setDone("[הדביקי|הדבק|מדביקים] כאן פוסטים, או קישור לעמוד האינסטגרם")} />
        </Buttons>
      </View>
      <Done text={done} />

      <View style={{ gap: 8 }}>
        <Header text="הטון" />
        <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 14, overflow: "hidden" }}>
          {scales.map(x => <ScaleRow key={x.id} from={x.from} to={x.to} value={x.value} onChange={v => setScales(l => l.map(y => (y.id === x.id ? { ...y, value: v } : y)))} />)}
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Header text="מילים שלך" />
        <Chips>{s.myWords.map(w => <Chip key={w} label={w} />)}<Chip label="+ להוסיף" onPress={() => {}} /></Chips>
      </View>
      <View style={{ gap: 8 }}>
        <Header text="מילים שלא אומרים" />
        <Chips>{s.neverWords.map(w => <Chip key={w} label={w} strike />)}<Chip label="+ להוסיף" onPress={() => {}} /></Chips>
      </View>

      <Section header="איך פותחים ואיך סוגרים">
        {s.openers.map(o => <Row key={o} title={o} subtitle="פתיחה" sf="text.line.first.and.arrowtriangle.forward" md="first_page" />)}
        {s.closers.map(o => <Row key={o} title={o} subtitle="סגירה" sf="text.line.last.and.arrowtriangle.forward" md="last_page" />)}
        <Row title="אימוג'י" value={s.emoji} />
      </Section>

      <Section header="איך זה נראה בסרטון" footer="הכתוביות, הצבעים והקצב יוצאים ככה בכל סרטון ובכל קרוסלה. אפשר להעלות גופן משלך.">
        <Row title="גופן" value={s.look.font} />
        <Row title="כתוביות" subtitle={s.look.captions} />
        <Row title="קצב עריכה" value={s.look.pace} />
        <Row title="צבעים" accessory={<View style={{ flexDirection: "row", gap: 6 }}>{s.look.colors.map(col => <View key={col} style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: col, borderWidth: 1, borderColor: c.separator }} />)}</View>} />
      </Section>

      <View style={{ gap: 8 }}>
        <Header text="[נסי|נסה|לנסות]: טקסט כלשהו, בסגנון הזה" />
        <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 14, padding: 16 }}>
          <TextInput defaultValue={styleRewrite.before} multiline accessibilityLabel="טקסט לשכתוב"
            style={[type.body as any, { color: c.label, textAlign: "right", writingDirection: "rtl", minHeight: 80, padding: 0 }]} />
        </View>
        <Buttons><Button flex title="לכתוב בסגנון שלי" onPress={() => setTried(true)} /></Buttons>
        {tried ? (
          <>
            <View style={{ marginHorizontal: 20, backgroundColor: c.soft, borderRadius: 14, padding: 16 }}>
              <Text selectable style={[type.body as any, { color: c.onSoft, writingDirection: "rtl", fontFamily: font.medium }]}>{styleRewrite.after}</Text>
            </View>
            <Section header="מה שונה, ולמה">
              {styleRewrite.changes.map(ch => <Row key={ch.what} title={ch.what} subtitle={ch.why} />)}
            </Section>
          </>
        ) : null}
      </View>

      <Note>הסגנון של לקוח נשמר בתיק שלו. כשכותבים לו תוכן, הסטודיו עובר לסגנון שלו לבד.</Note>
    </Screen>
  );
}

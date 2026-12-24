// "הבוט שלי": three ready ManyChat conversations (data/bots.ts). Pick one, fill in a few details, and copy every message.
import { useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { Screen } from "@/components/screen";
import { Segmented } from "@/components/segmented";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons, Field, Fields, Note } from "@/components/form";
import { Icon } from "@/components/icon";
import { Copy } from "@/components/copy";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { botChecks, bots, fill, missing, storeKey, type Bot, type BotStep, type BotValues } from "@/data/bots";
import { myBots } from "@/data/my-bots";

export function Bots() {
  const c = useColors();
  const { values, done } = myBots.useStore();
  const [id, setId] = useState(bots[0].id);
  const bot = bots.find(b => b.id === id) ?? bots[0];
  const left = missing(bot, values);
  return (
    <Screen back title="הבוט שלי" subtitle="שיחות מוכנות למאניצ׳אט. ממלאים כמה פרטים, ומעתיקים.">
      <Segmented value={id} onChange={setId} options={bots.map(b => ({ key: b.id, label: b.tab }))} />
      <View style={{ marginHorizontal: 20, gap: 6 }}>
        <Text accessibilityRole="header" style={{ fontFamily: font.display, fontSize: 22, lineHeight: 28, color: c.label, writingDirection: "rtl" }}>{bot.title}</Text>
        <Text style={[type.body as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{`${bot.line} ${bot.when}`}</Text>
      </View>

      <Fields key={bot.id} header="הפרטים שלך" footer={left.length ? `נשאר למלא: ${left.map(f => f.label).join(", ")}.` : "הכול מלא. ההודעות למטה מוכנות."}>
        {bot.fields.map((f, i) => (
          <Field key={f.key} label={f.label} value={values[storeKey(bot, f.key)] ?? f.start} placeholder={f.placeholder} ltr={f.ltr}
            onChange={v => myBots.write(storeKey(bot, f.key), v)} last={i === bot.fields.length - 1} />
        ))}
      </Fields>

      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        <Text accessibilityRole="header" style={[type.section as any, { color: c.label, paddingHorizontal: 4 }]}>השיחה, לפי הסדר</Text>
        {bot.steps.map((s, i) => <Step key={`${bot.id}${i}`} n={i + 1} step={s} bot={bot} values={values} />)}
      </View>

      {bot.installLink
        ? <Buttons><Button flex title="התקנה במאניצ׳אט" onPress={() => Linking.openURL(bot.installLink!)} /></Buttons>
        : <Note>בינתיים מעתיקים כל הודעה למאניצ׳אט. קישור שמתקין הכול בלחיצה, וצילומי מסך של כל שלב, עוד בהכנה.</Note>}

      <Section header="לפני שמפעילים">
        {botChecks.map((text, i) => {
          const key = `${bot.id}.${i}`;
          const on = done.includes(key);
          return (
            <Pressable key={key} onPress={() => myBots.toggle(key)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
              style={{ flexDirection: "row", gap: 12, minHeight: 44, paddingVertical: 11, alignItems: "flex-start" }}>
              <Icon sf={on ? "checkmark.circle.fill" : "circle"} md={on ? "check_circle" : "radio_button_unchecked"} size={22} color={on ? c.accent : c.tertiaryLabel} />
              <Text style={[type.body as any, { flex: 1, color: on ? c.secondaryLabel : c.label, writingDirection: "rtl" }]}>{text}</Text>
            </Pressable>
          );
        })}
      </Section>
      <Section header="איך עושים את זה">
        <Row title="הבוט הראשון שלך" subtitle="השיעור: מחברים, בונים, משנים ובודקים" sf="book" md="menu_book" href="/lesson/organic-7" />
        <Row title="המדריך המלא למאניצ׳אט" subtitle="מה מותר, כמה זה עולה, ומה מודדים" sf="list.bullet" md="list" href="/guide/manychat" />
      </Section>
    </Screen>
  );
}

function Step({ n, step, bot, values }: { n: number; step: BotStep; bot: Bot; values: BotValues }) {
  const c = useColors();
  return (
    <View style={{ backgroundColor: c.cell, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 16, gap: 10 }}>
      <View style={{ gap: 2 }}>
        <Text style={[type.headline as any, { color: c.label, writingDirection: "rtl" }]}>{`${n}. ${step.title}`}</Text>
        <Text style={[type.subhead as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{step.where}</Text>
      </View>
      {step.texts.map(t => {
        const text = fill(bot, t, values);
        return (
          <View key={t}>
            <View style={{ backgroundColor: c.fill, borderRadius: 14, borderCurve: "continuous", padding: 14 }}>
              <Text selectable style={[type.body as any, { color: c.label, writingDirection: "rtl" }]}>{text}</Text>
            </View>
            <Copy text={text} />
          </View>
        );
      })}
      {step.buttons ? (
        <View style={{ gap: 6 }}>
          <Text style={[type.footnote as any, { color: c.secondaryLabel, fontFamily: font.bold, writingDirection: "rtl" }]}>{step.buttons.length === 1 ? "הכפתור מתחת להודעה" : "הכפתורים מתחת להודעה"}</Text>
          {step.buttons.map(b => (
            <View key={b} style={{ borderWidth: 1, borderColor: c.separator, borderRadius: 12, padding: 10 }}>
              <Text selectable style={[type.callout as any, { color: c.label, textAlign: "center", fontFamily: font.bold }]}>{fill(bot, b, values)}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {step.note ? <Text style={[type.subhead as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{fill(bot, step.note, values)}</Text> : null}
    </View>
  );
}

// A ready piece to fill in and copy: a few fields, the steps with their texts and tables, and a checklist.
// Used by the ManyChat bots (screens/bots.tsx) and by the systems (screens/systems.tsx).
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { Section } from "./grouped-list";
import { Field, Fields } from "./form";
import { Icon } from "./icon";
import { Copy } from "./copy";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { fill, missing, storeKey, type Bot, type BotStep, type BotValues } from "@/data/bots";
import { myBots } from "@/data/my-bots";

export function Kit({ bot, checks, stepsTitle, checksTitle, children }: { bot: Bot; checks: string[]; stepsTitle: string; checksTitle: string; children?: ReactNode }) {
  const c = useColors();
  const { values, done } = myBots.useStore();
  const left = missing(bot, values);
  return (
    <>
      <View style={{ marginHorizontal: 20, gap: 6 }}>
        <Text accessibilityRole="header" style={{ fontFamily: font.display, fontSize: 22, lineHeight: 28, color: c.label, writingDirection: "rtl" }}>{bot.title}</Text>
        <Text style={[type.body as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{`${bot.line} ${bot.when}`}</Text>
      </View>

      <Fields key={bot.id} header="הפרטים שלך" footer={left.length ? `נשאר למלא: ${left.map(f => f.label).join(", ")}.` : "הכול מלא. הטקסטים למטה מוכנים."}>
        {bot.fields.map((f, i) => (
          <Field key={f.key} label={f.label} value={values[storeKey(bot, f.key)] ?? f.start} placeholder={f.placeholder} ltr={f.ltr}
            onChange={v => myBots.write(storeKey(bot, f.key), v)} last={i === bot.fields.length - 1} />
        ))}
      </Fields>

      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        <Text accessibilityRole="header" style={[type.section as any, { color: c.label, paddingHorizontal: 4 }]}>{stepsTitle}</Text>
        {bot.steps.map((s, i) => <Step key={`${bot.id}${i}`} n={i + 1} step={s} bot={bot} values={values} />)}
      </View>

      {children}

      <Section header={checksTitle}>
        {checks.map((text, i) => {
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
    </>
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
      {step.table ? (
        <View>
          <View style={{ backgroundColor: c.fill, borderRadius: 14, borderCurve: "continuous", padding: 14, gap: 6 }}>
            {step.table[0].map((head, i) => {
              const sample = step.table!.slice(1).map(r => fill(bot, r[i], values)).filter(Boolean).join(" / ");
              return (
                <View key={head} style={{ flexDirection: "row", gap: 10 }}>
                  <Text style={[type.callout as any, { flex: 1, color: c.label, fontFamily: font.bold, writingDirection: "rtl" }]}>{head}</Text>
                  <Text style={[type.callout as any, { flex: 1, color: c.secondaryLabel, writingDirection: "rtl" }]}>{sample}</Text>
                </View>
              );
            })}
          </View>
          <Copy label="העתקת הטבלה" text={step.table.map(r => r.map(x => fill(bot, x, values)).join("\t")).join("\n")} />
        </View>
      ) : null}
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

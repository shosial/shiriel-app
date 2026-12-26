// "נושא השבוע": the weekly sheet to fill in (data/trend-week.ts), one day at a time, and the earlier weeks with what they brought.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { Screen } from "@/components/screen";
import { Segmented } from "@/components/segmented";
import { Section, Row } from "@/components/grouped-list";
import { Field, Fields } from "@/components/form";
import { CheckRow } from "@/components/check-row";
import { Copy } from "@/components/copy";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { dateLabel, isoDay } from "@/data/mine";
import { findLesson } from "@/data/lessons";
import { dayFor, days, fillSheet, isEmpty, sundayOf, waitsForNumbers } from "@/data/trend-week";
import { myWeeks } from "@/data/my-weeks";

const weekName = (start: string) => `השבוע של ${dateLabel(start)}`;

export function WeekSheet() {
  const c = useColors();
  const { weeks } = myWeeks.useStore();
  const now = sundayOf(isoDay());
  const [start, setStart] = useState(now);
  const [dayId, setDay] = useState(dayFor(isoDay()));
  const day = days.find(d => d.id === dayId)!;
  const week = weeks.find(w => w.start === start) ?? { start, values: {}, done: [] };
  const waiting = start === now ? waitsForNumbers(weeks, now) : undefined;
  const others = weeks.filter(w => w.start !== start && !isEmpty(w));
  const lesson = findLesson("organic-8");
  const open = (to: string, tab: string) => { setStart(to); setDay(tab); };
  return (
    <Screen back title="נושא השבוע" subtitle="נושא אחד בשבוע, מהרעיון ועד המספרים. על התחום שלך, או על התחום של לקוח.">
      {waiting ? (
        <Section>
          <Row title="לרשום את המספרים מהשבוע הקודם" subtitle={waiting.values.topic} sf="chart.bar" md="bar_chart" onPress={() => open(waiting.start, "num")} />
        </Section>
      ) : null}
      {start !== now ? <Section><Row title="לחזור לשבוע הזה" sf="calendar" md="calendar_today" onPress={() => open(now, dayFor(isoDay()))} /></Section> : null}
      <Segmented value={dayId} onChange={setDay} options={days.map(d => ({ key: d.id, label: d.tab }))} />
      <View style={{ marginHorizontal: 20, gap: 6 }}>
        <Text style={[type.footnote as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{weekName(start)}</Text>
        <Text accessibilityRole="header" style={{ fontFamily: font.display, fontSize: 22, lineHeight: 28, color: c.label, writingDirection: "rtl" }}>{day.title}</Text>
        <Text style={[type.body as any, { color: c.secondaryLabel, writingDirection: "rtl" }]}>{day.line}</Text>
      </View>
      <Fields key={start + dayId}>
        {day.fields.map((f, i) => (
          <Field key={f.key} label={f.label} value={week.values[f.key]} placeholder={f.placeholder} last={i === day.fields.length - 1}
            onChange={v => myWeeks.write(start, f.key, v)} />
        ))}
      </Fields>
      {day.copy ? (
        <View style={{ paddingHorizontal: 20, gap: 8 }}>
          <Text accessibilityRole="header" style={[type.section as any, { color: c.label }]}>{day.copy.title}</Text>
          <View style={{ backgroundColor: c.fill, borderRadius: 14, borderCurve: "continuous", padding: 14 }}>
            <Text selectable style={[type.body as any, { color: c.label, writingDirection: "rtl" }]}>{fillSheet(day.copy.text, week.values)}</Text>
          </View>
          <Copy text={fillSheet(day.copy.text, week.values)} />
        </View>
      ) : null}
      <Section header="לפני שממשיכים">
        {day.checks.map((text, i) => {
          const key = `${day.id}.${i}`;
          return <CheckRow key={key} text={text} on={week.done.includes(key)} onPress={() => myWeeks.toggle(start, key)} />;
        })}
      </Section>
      {others.length ? (
        <Section header="שבועות אחרים">
          {others.map(w => (
            <Row key={w.start} title={w.values.topic?.trim() || "עוד בלי נושא"} onPress={() => open(w.start, w.start < now ? "num" : "sun")}
              subtitle={[weekName(w.start), w.values.views?.trim() && `צפיות: ${w.values.views}`, w.values.talks?.trim() && `שיחות: ${w.values.talks}`].filter(Boolean).join(" · ")} />
          ))}
        </Section>
      ) : null}
      <Section header="איך עושים את זה">
        <Row title={lesson.title} subtitle={lesson.teaser} sf="book" md="menu_book" href="/lesson/organic-8" />
      </Section>
    </Screen>
  );
}

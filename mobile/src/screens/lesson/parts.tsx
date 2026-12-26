// Pieces shared by the lesson screens: the chapter list, a progress line with times, the week streak and the task of the day.
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text, TextInput } from "@/components/text";
import { useRouter } from "expo-router";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { useColors, heroFill } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { fmt, type Lesson } from "@/data/lessons";
import { mine, useStreak } from "@/data/mine";
import { taskCheck, type Check } from "@/data/feedback";
import { chapterStart, type Form } from "./player";

const two = (n: number) => String(n).padStart(2, "0");

// numbered chapters 01-05; the current one in the accent, finished ones quiet
export function Chapters({ lesson, form, current, onJump, onWatch }: { lesson: Lesson; form: Form; current: number; onJump: (i: number) => void; onWatch?: (i: number) => void }) {
  const c = useColors();
  return (
    <View style={{ paddingHorizontal: 20 }}>
      {lesson.chapters.map((ch, i) => {
        const on = i === current;
        return (
          <View key={i} style={{ borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: c.separator }}>
            <Press onPress={() => onJump(i)} label={`פרק ${i + 1}: ${ch.title}`}>
              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16, paddingVertical: 13 }}>
                <Text style={{ fontFamily: on ? font.numMedium : font.numLight, fontSize: 15, lineHeight: 23, color: on ? c.label : c.tertiaryLabel, width: 22 }}>{two(i + 1)}</Text>
                <Text style={[type.body as any, { flex: 1, color: i < current ? c.secondaryLabel : c.label, fontFamily: on ? font.bold : font.regular, writingDirection: "rtl" }]}>{ch.title}</Text>
                <Text style={{ fontFamily: font.num, fontSize: 14, lineHeight: 23, color: c.secondaryLabel }}>{fmt(chapterStart(lesson, i, form))}</Text>
              </View>
            </Press>
            {form === "audio" && ch.visual && onWatch ? (
              <Press onPress={() => onWatch(i)} label="כדאי להציץ בסרטון" style={{ alignSelf: "flex-start", marginStart: 38, marginBottom: 12 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: c.blush, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 }}>
                  <Icon sf="play.rectangle" md="smart_display" size={15} color={c.blushInk} />
                  <Text style={{ fontFamily: font.medium, fontSize: 14, color: c.blushInk }}>כדאי להציץ בסרטון: {ch.visual}</Text>
                </View>
              </Press>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

export function TimeLine({ at, of, color, dark }: { at: number; of: number; color?: any; dark?: boolean }) {
  const c = useColors();
  const tone = dark ? "rgba(255,255,255,0.6)" : c.secondaryLabel;
  return (
    <View style={{ gap: 6 }}>
      <View style={{ height: 4, borderRadius: 12, backgroundColor: dark ? "rgba(255,255,255,0.18)" : c.fill, overflow: "hidden" }}>
        <View style={{ width: `${Math.min(100, (at / of) * 100)}%`, height: "100%", backgroundColor: color ?? c.accent }} />
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontFamily: font.num, fontSize: 14, color: tone }}>{fmt(at)}</Text>
        <Text style={{ fontFamily: font.num, fontSize: 14, color: tone }}>{fmt(of)}</Text>
      </View>
    </View>
  );
}

// the week from Sunday to Saturday, a soft dot for each day with learning
export function Streak({ extra = 0 }: { extra?: number }) {
  const c = useColors();
  const streak = useStreak();
  const days = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
  const free = streak.freezes ? " יום חופש אחד בשבוע לא שובר אותו." : "";
  // a finished lesson counts today, unless today is already counted
  const add = extra > 0 && !streak.week[streak.todayIndex] ? 1 : 0;
  const week = streak.week.map((d, i) => d || (extra > 0 && i === streak.todayIndex));
  return (
    <View style={{ marginHorizontal: 20, paddingTop: 16, gap: 14, borderTopWidth: 1, borderTopColor: c.separator }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10 }}>
        <Text style={{ fontFamily: font.numLight, fontSize: 40, lineHeight: 44, color: c.label }}>{streak.days + add}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[type.headline as any, { color: c.label }]}>{streak.days + add === 1 ? "יום ברצף" : "ימים ברצף"}</Text>
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>
            {extra ? "היום נספר." : streak.week[streak.todayIndex] ? `היום כבר נספר.${free}` : `צעד אחד היום שומר על הרצף.${free}`}
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        {days.map((d, i) => (
          <View key={d} style={{ alignItems: "center", gap: 6 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: week[i] ? c.label : "transparent", borderWidth: week[i] ? 0 : i === streak.todayIndex ? 1.5 : StyleSheet.hairlineWidth * 2, borderColor: i === streak.todayIndex ? c.accent : c.tertiaryLabel }}>
              {week[i] ? <Icon sf="checkmark" md="check" size={14} color={c.groupedBackground} weight="bold" /> : null}
            </View>
            <Text style={{ fontFamily: i === streak.todayIndex ? font.bold : font.regular, fontSize: 14, color: c.secondaryLabel }}>{d}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// One small task after the lesson, that puts it to work in the real business. Where the lesson has clear rules, the answer is
// written here and gets feedback right away (data/feedback.ts); otherwise it is marked as done.
export function TaskCard({ lesson }: { lesson: Lesson }) {
  const c = useColors();
  const router = useRouter();
  const check = taskCheck(lesson.id);
  const [text, setText] = useState("");
  const [result, setResult] = useState<Check[]>();
  const [done, setDone] = useState(false);
  if (!lesson.task.text) return null;
  const ok = result?.every(r => r.ok);
  const finish = () => { setDone(true); mine.win(`משימה: ${lesson.task.text}`); };
  const button = (title: string, onPress: () => void) => (
    <Press onPress={onPress} label={title}>
      <View style={{ backgroundColor: c.onHero, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 24, alignItems: "center" }}>
        <Text style={[type.headline as any, { color: c.hero }]}>{title}</Text>
      </View>
    </Press>
  );
  return (
    <View style={{ ...heroFill(c), marginHorizontal: 20, borderRadius: 20, borderCurve: "continuous", padding: 20, gap: 14 }}>
      <Text style={[type.footnote as any, { color: c.heroSub, fontFamily: font.bold }]}>המשימה של השיעור</Text>
      <Text style={{ fontFamily: font.display, fontSize: 24, lineHeight: 31, color: c.onHero, writingDirection: "rtl" }}>{lesson.task.text}</Text>
      <Text style={[type.subhead as any, { color: c.heroSub }]}>{lesson.task.why}</Text>
      {check && !done ? (
        <TextInput value={text} onChangeText={t => { setText(t); setResult(undefined); }} multiline placeholder={check.hint} placeholderTextColor={c.tertiaryLabel} accessibilityLabel="התשובה למשימה"
          style={{ fontFamily: font.regular, fontSize: 17, lineHeight: 25, color: c.label, backgroundColor: c.cell, borderRadius: 14, padding: 14, minHeight: 120, textAlign: "right", writingDirection: "rtl", textAlignVertical: "top" }} />
      ) : null}
      {result ? (
        <View style={{ gap: 10 }}>
          <Text style={[type.headline as any, { color: c.onHero }]}>{ok ? "עובד. אפשר להשתמש בזה היום" : "בסיס טוב. הנה מה לחדד"}</Text>
          {result.map(r => (
            <View key={r.text} style={{ flexDirection: "row", gap: 10 }}>
              <Icon sf={r.ok ? "checkmark" : "arrow.turn.down.left"} md={r.ok ? "check" : "edit"} size={18} color={c.onHero} />
              <Text style={[type.callout as any, { color: c.onHero, flex: 1, writingDirection: "rtl" }]}>{r.text}</Text>
            </View>
          ))}
          <Text style={[type.footnote as any, { color: c.heroSub }]}>הבדיקה היא לפי הכללים של השיעור. היא לא מחליפה משוב של אדם.</Text>
        </View>
      ) : null}
      {done ? <><Text style={[type.headline as any, { color: c.onHero }]}>יפה. נוסף לניצחונות הקטנים שלך.</Text>{button("לצעד הבא", () => router.navigate("/"))}</>
        : check && !ok ? button(result ? "לבדוק שוב" : "לקבל משוב", () => text.trim() && setResult(check.run(text)))
        : button("עשיתי", finish)}
    </View>
  );
}

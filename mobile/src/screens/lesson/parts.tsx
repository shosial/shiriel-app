// Pieces shared by the lesson screens: the chapter list, a progress line with times, the week streak and the task of the day.
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { fmt, streak, type Lesson } from "@/data/lessons";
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
                <Text style={{ fontFamily: on ? font.numMedium : font.numLight, fontSize: 15, lineHeight: 23, color: on ? c.accent : c.tertiaryLabel, width: 22 }}>{two(i + 1)}</Text>
                <Text style={[type.body as any, { flex: 1, color: i < current ? c.secondaryLabel : c.label, fontFamily: on ? font.bold : font.regular, writingDirection: "rtl" }]}>{ch.title}</Text>
                <Text style={{ fontFamily: font.num, fontSize: 13, lineHeight: 23, color: c.secondaryLabel }}>{fmt(chapterStart(lesson, i, form))}</Text>
              </View>
            </Press>
            {form === "audio" && ch.visual && onWatch ? (
              <Press onPress={() => onWatch(i)} label="כדאי להציץ בסרטון" style={{ alignSelf: "flex-start", marginStart: 38, marginBottom: 12 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: c.blush, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}>
                  <Icon sf="play.rectangle" md="smart_display" size={15} color={c.blushInk} />
                  <Text style={{ fontFamily: font.medium, fontSize: 13, color: c.blushInk }}>כדאי להציץ בסרטון: {ch.visual}</Text>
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
      <View style={{ height: 4, borderRadius: 2, backgroundColor: dark ? "rgba(255,255,255,0.18)" : c.fill, overflow: "hidden" }}>
        <View style={{ width: `${Math.min(100, (at / of) * 100)}%`, height: "100%", backgroundColor: color ?? c.accent }} />
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontFamily: font.num, fontSize: 12, color: tone }}>{fmt(at)}</Text>
        <Text style={{ fontFamily: font.num, fontSize: 12, color: tone }}>{fmt(of)}</Text>
      </View>
    </View>
  );
}

// the week from Sunday to Saturday, a soft dot for each day with learning
export function Streak({ extra = 0 }: { extra?: number }) {
  const c = useColors();
  const days = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
  // a finished lesson counts today, unless today is already counted
  const add = extra > 0 && !streak.week[streak.todayIndex] ? 1 : 0;
  const week = streak.week.map((d, i) => d || (extra > 0 && i === streak.todayIndex));
  return (
    <View style={{ marginHorizontal: 16, backgroundColor: c.cell, borderRadius: 20, borderCurve: "continuous", padding: 18, gap: 14, boxShadow: c.shadow }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10 }}>
        <Text style={{ fontFamily: font.numLight, fontSize: 40, lineHeight: 44, color: c.label }}>{streak.days + add}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[type.headline as any, { color: c.label }]}>ימים ברצף</Text>
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>
            {extra ? "היום נספר. כל הכבוד!" : streak.week[streak.todayIndex] ? `היום כבר נספר. יש לכם ${streak.freezes} יום חופש השבוע, למקרה שצריך.` : `צעד אחד היום שומר על הרצף. יש לכם ${streak.freezes} יום חופש השבוע.`}
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        {days.map((d, i) => (
          <View key={d} style={{ alignItems: "center", gap: 6 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: week[i] ? c.label : "transparent", borderWidth: week[i] ? 0 : i === streak.todayIndex ? 1.5 : StyleSheet.hairlineWidth * 2, borderColor: i === streak.todayIndex ? c.accent : c.tertiaryLabel }}>
              {week[i] ? <Icon sf="checkmark" md="check" size={14} color={c.groupedBackground} weight="bold" /> : null}
            </View>
            <Text style={{ fontFamily: i === streak.todayIndex ? font.bold : font.regular, fontSize: 12, color: c.secondaryLabel }}>{d}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// one small task after the lesson, that puts it to work in the real business
export function TaskCard({ lesson }: { lesson: Lesson }) {
  const c = useColors();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  return (
    <View style={{ marginHorizontal: 16, backgroundColor: c.hero, borderRadius: 24, borderCurve: "continuous", padding: 22, gap: 14 }}>
      <Text style={[type.footnote as any, { color: c.accent, fontFamily: font.bold }]}>המשימה של היום</Text>
      <Text style={{ fontFamily: font.display, fontSize: 25, lineHeight: 31, color: c.onHero, writingDirection: "rtl" }}>{lesson.task.text}</Text>
      <Text style={[type.subhead as any, { color: c.onHero, opacity: 0.6 }]}>{lesson.task.why}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 20 }}>
        <Press onPress={() => (added ? router.navigate("/") : setAdded(true))} label={added ? "ל'היום שלי'" : "להוסיף להיום"}>
          <View style={{ backgroundColor: c.onHero, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 24 }}>
            <Text style={[type.headline as any, { color: c.hero }]}>{added ? "ל'היום שלי'" : "להוסיף להיום"}</Text>
          </View>
        </Press>
        {added ? <Text style={{ fontFamily: font.medium, fontSize: 15, color: c.green }}>נוסף כצעד הבא</Text> : null}
      </View>
    </View>
  );
}

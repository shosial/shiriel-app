// "אתגר סטורי של שבוע" (data/story-challenge.ts): today's task first on the soft terracotta card with a "done" button,
// then the seven days with their state, and the weekly review once the week is done. Each day opens its lesson.
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Card } from "@/components/card";
import { Press } from "@/components/press";
import { Progress } from "@/components/progress";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { challenge, challengeDays, todayIndex, useChallenge, weekReview, type ChallengeDay } from "@/data/story-challenge";
import { courseLessons } from "@/content";
import { outOf } from "@/data/format";
import { player } from "./lesson/player";

export function StoryChallenge() {
  const c = useColors();
  const router = useRouter();
  const done = useChallenge();
  const i = todayIndex(done);
  const today = i >= 0 ? challengeDays[i] : undefined;
  const open = (id: string) => { player.setForm("video"); router.push(`/lesson/${id}`); };

  return (
    <Screen back title="אתגר סטורי של שבוע" subtitle="שבעה ימים, משימה אחת קטנה כל יום. [תתרגלי|תתרגל|מתרגלים] את מה שלמדנו על סטורי, ובסוף [בדקי|בדוק|בודקים] מה עבד.">
      <View style={{ paddingHorizontal: 20, gap: 8 }}>
        <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{outOf(done.size, challengeDays.length)} ימים</Text>
        <Progress value={done.size / challengeDays.length} />
      </View>

      {today ? <Today d={today} onDone={() => challenge.toggle(today.day)} onLesson={() => open(today.lessonId)} /> : (
        <Card bg={c.hero}>
          <Text style={[type.footnote as any, { color: c.heroAccent, fontFamily: font.bold }]}>סיימת את השבוע</Text>
          <Text style={{ fontFamily: font.display, fontSize: 24, lineHeight: 30, color: c.onHero }}>עכשיו [בדקי|בדוק|בודקים] מה עבד</Text>
          {weekReview.map((q, n) => (
            <Text key={n} style={[type.callout as any, { color: c.onHero }]}>{n + 1}. {q}</Text>
          ))}
          <Press role="link" label="לשיעור סטורי ממומן" onPress={() => open("paid-6")}>
            <Text style={[type.headline as any, { color: c.onHero, textDecorationLine: "underline" }]}>מהסטורי שעבד, לסטורי ממומן</Text>
          </Press>
        </Card>
      )}

      <Section header="שבעת הימים" footer="אפשר לסמן יום כעשוי, או לבטל סימון. כל יום פותח את השיעור שהוא מתרגל.">
        {challengeDays.map(d => (
          <Row key={d.day} title={`יום ${d.day} · ${d.title}`} subtitle={`${d.minutes} דק' · ${d.task}`}
            accessory={<Press label={done.has(d.day) ? "לבטל סימון" : "סימון כעשוי"} onPress={() => challenge.toggle(d.day)}>
              <Icon sf={done.has(d.day) ? "checkmark.circle.fill" : "circle"} md={done.has(d.day) ? "check_circle" : "radio_button_unchecked"} size={24}
                color={done.has(d.day) ? c.accent : c.tertiaryLabel} />
            </Press>}
            onPress={() => open(d.lessonId)} />
        ))}
      </Section>
    </Screen>
  );
}

function Today({ d, onDone, onLesson }: { d: ChallengeDay; onDone: () => void; onLesson: () => void }) {
  const c = useColors();
  const lesson = courseLessons.find(l => l.id === d.lessonId);
  return (
    <Card bg={c.hero}>
      <Text style={[type.footnote as any, { color: c.heroSub, fontFamily: font.bold }]}>המשימה של היום · יום {d.day}</Text>
      <Text style={{ fontFamily: font.display, fontSize: 24, lineHeight: 30, color: c.onHero, writingDirection: "rtl" }}>{d.title}</Text>
      <Text style={[type.callout as any, { color: c.onHero }]}>{d.task}</Text>
      <View style={{ gap: 4 }}>
        {d.steps.map((s, n) => <Text key={n} style={[type.subhead as any, { color: c.heroSub }]}>• {s}</Text>)}
      </View>
      <View style={{ backgroundColor: c.cell, borderRadius: 14, padding: 14, gap: 4 }}>
        <Text style={[type.caption as any, { color: c.secondaryLabel, fontFamily: font.bold }]}>אפשר להגיד בערך כך</Text>
        <Text style={[type.callout as any, { color: c.label }]}>{d.sample}</Text>
      </View>
      {d.sticker ? <Text style={[type.subhead as any, { color: c.onHero }]}>מדבקה: {d.sticker}</Text> : null}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
        <Press onPress={onDone} label="עשיתי">
          <View style={{ backgroundColor: c.onHero, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 26 }}>
            <Text style={[type.headline as any, { color: c.hero }]}>עשיתי</Text>
          </View>
        </Press>
        {lesson ? (
          <Press role="link" onPress={onLesson} label={`לשיעור: ${lesson.title}`}>
            <Text style={[type.subhead as any, { color: c.heroSub, fontFamily: font.medium }]}>לשיעור: {lesson.title}</Text>
          </Press>
        ) : null}
      </View>
    </Card>
  );
}

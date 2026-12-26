// One lesson in three forms: video (to see), audio (to hear on the way) and a quiz (to check).
// The same chapters in every form, and the place is kept: switching from video to audio continues in the same chapter.
// The quiz checks what was learned; whoever already knows the material can take it first, and passing completes the lesson.
// A visual lesson (lesson.visualOnly: screen demos, tools) has no audio form and no drive mode, only video and quiz.
// A lesson without a recording yet is read on the screen, then the quiz. See docs/learning-formats.md.
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Segmented } from "@/components/segmented";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { Button, Note } from "@/components/form";
import { Section, Row } from "@/components/grouped-list";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { findLesson, fmt, isRead, type Lesson } from "@/data/lessons";
import { stageOf } from "@/data/training";
import { isHeard, isQuizzed, player, position, total, usePlayer, type Form } from "./player";
import { Chapters, TaskCard, TimeLine } from "./parts";
import { Facts } from "./facts";
import { PASS, Quiz } from "./quiz";
import { minutesText } from "@/data/format";
import { AudioCue, LessonMedia, trackFor } from "./media";

const speeds = [1, 1.25, 1.5, 2];
const nextSpeed = (s: number) => speeds[(speeds.indexOf(s) + 1) % speeds.length];

function RoundButton({ sf, md, label, onPress, big, bg, fg }: { sf: string; md: string; label: string; onPress: () => void; big?: boolean; bg?: any; fg?: any }) {
  const c = useColors();
  const size = big ? 68 : 44;
  return (
    <Press onPress={onPress} label={label}>
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg ?? (big ? c.tint : c.fill), alignItems: "center", justifyContent: "center" }}>
        <Icon sf={sf} md={md} size={big ? 28 : 20} color={fg ?? (big ? c.onTint : c.label)} />
      </View>
    </Press>
  );
}

export function Controls({ onDark }: { onDark?: boolean }) {
  const c = useColors();
  const s = usePlayer();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 22 }}>
      {/* in RTL the first child sits on the right: "back 10" on the right, like the Hebrew podcast apps */}
      <RoundButton sf="gobackward.10" md="replay_10" label="10 שניות אחורה" onPress={() => player.skip(-10)} />
      <RoundButton big sf={s.playing ? "pause.fill" : "play.fill"} md={s.playing ? "pause" : "play_arrow"} label={s.playing ? "עצירה" : "ניגון"} onPress={player.toggle} />
      <RoundButton sf="goforward.10" md="forward_10" label="10 שניות קדימה" onPress={() => player.skip(10)} />
      <Press onPress={() => player.setSpeed(nextSpeed(s.speed))} label={`מהירות ${s.speed}`}>
        <View style={{ minWidth: 48, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, borderColor: onDark ? "rgba(255,255,255,0.3)" : c.separator }}>
          <Text style={{ fontFamily: font.numMedium, fontSize: 14, textAlign: "center", color: onDark ? "#fff" : c.label }}>{s.speed}x</Text>
        </View>
      </Press>
    </View>
  );
}

// a lesson whose video is not made yet says so, and is read here in full (24.12.2026; instead of an empty dark frame)
function Reading({ lesson, done }: { lesson: Lesson; done: boolean }) {
  const c = useColors();
  return (
    <>
      <View style={{ marginHorizontal: 20, flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: c.soft, borderRadius: 16, borderCurve: "continuous", padding: 16 }}>
        <Icon sf="book" md="menu_book" size={22} color={c.onSoft} />
        <Text style={[type.callout as any, { color: c.onSoft, flex: 1, writingDirection: "rtl" }]}>{lesson.visualOnly ? "ההדגמה על המסך וצילומי המסך בהכנה. בינתיים [תקראי|תקרא|קוראים] כאן את כל השלבים." : "הסרטון והקריינות בהכנה. בינתיים [תקראי|תקרא|קוראים] את השיעור כאן."}</Text>
      </View>
      {lesson.chapters.map((ch, i) => (
        <View key={ch.title} style={{ marginHorizontal: 20, gap: 8 }}>
          <Text accessibilityRole="header" style={{ fontFamily: font.display, fontSize: 22, lineHeight: 28, color: c.label, writingDirection: "rtl" }}>{`${i + 1}. ${ch.title}`}</Text>
          {ch.script ? <Text selectable style={[type.body as any, { color: c.label, writingDirection: "rtl", lineHeight: 28 }]}>{ch.script.audio || ch.script.video}</Text>
            : ch.slide.map(line => <Text key={line} style={[type.body as any, { color: c.label, writingDirection: "rtl", lineHeight: 28 }]}>{line}</Text>)}
        </View>
      ))}
      {!done && lesson.quiz.length ? <View style={{ marginHorizontal: 20 }}><Button title="קראתי, לחידון" onPress={() => { player.read(); player.setForm("quiz"); }} /></View> : null}
    </>
  );
}

// the audio form: a big quiet player, like a podcast episode (with the line being said, when there is a real file)
function AudioFrame({ lesson }: { lesson: Lesson }) {
  const c = useColors();
  const s = usePlayer();
  return (
    <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 14, borderCurve: "continuous", padding: 20, gap: 14, boxShadow: c.shadow }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <View style={{ width: 64, height: 64, borderRadius: 14, backgroundColor: c.hero, alignItems: "center", justifyContent: "center" }}>
          <Icon sf="headphones" md="headphones" size={28} color={c.onHero} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>פרק {s.chapter + 1} מתוך {lesson.chapters.length}</Text>
          <Text style={[type.headline as any, { color: c.label, writingDirection: "rtl" }]} numberOfLines={2}>{lesson.chapters[s.chapter].title}</Text>
        </View>
      </View>
      {trackFor(lesson.id, "audio") ? <View style={{ borderTopWidth: 1, borderTopColor: c.separator, paddingTop: 12, minHeight: 62 }}><Text style={{ color: c.label }}><AudioCue lesson={lesson} /></Text></View> : null}
    </View>
  );
}

// the words of the current chapter, for reading along or going back to a sentence (lessons from src/content)
function Transcript({ lesson, chapter, form }: { lesson: Lesson; chapter: number; form: "video" | "audio" }) {
  const c = useColors();
  const script = lesson.chapters[chapter]?.script;
  if (!script) return null;
  return (
    <View style={{ marginHorizontal: 20, gap: 8, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 18 }}>
      <Text style={[type.footnote as any, { color: c.secondaryLabel, fontFamily: font.bold }]}>מה אומרים בפרק</Text>
      <Text selectable style={[type.callout as any, { color: c.label, writingDirection: "rtl", lineHeight: 26 }]}>{form === "video" ? (trackFor(lesson.id, "video") ? script.video.split("\n\n").slice(1).join("\n\n") : script.video) : script.audio}</Text>
    </View>
  );
}

// a visual lesson plays its slide video for now; the real screen recording (Shiriel doing it on screen) comes later
function RecordingSoon() {
  const c = useColors();
  return (
    <View style={{ marginHorizontal: 20, flexDirection: "row", gap: 12, alignItems: "flex-start", backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 16 }}>
      <Icon sf="display" md="desktop_windows" size={22} color={c.secondaryLabel} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[type.headline as any, { color: c.label, writingDirection: "rtl" }]}>הדגמה על המסך בקרוב</Text>
        <Text style={[type.subhead as any, { color: c.secondaryLabel, writingDirection: "rtl", lineHeight: 22 }]}>
          בינתיים יש כאן סרטון שקפים עם כל השלבים. בקרוב יתווסף סרטון שבו רואים את הפעולות עצמן על המסך, צעד אחר צעד.
        </Text>
      </View>
    </View>
  );
}

// the quiz of a lesson that was not played yet: learn first, or show that you already know it (Shiriel, 24.12.2026;
// replaces the 14.12 rule that the quiz opened only after the lesson)
function QuizFirst({ lesson, onStart }: { lesson: Lesson; onStart: () => void }) {
  const c = useColors();
  return (
    <View style={{ marginHorizontal: 20, gap: 14, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 20 }}>
      <Text style={[type.title3 as any, { color: c.label, writingDirection: "rtl" }]}>כבר מוכר לך?</Text>
      <Text style={[type.callout as any, { color: c.secondaryLabel, writingDirection: "rtl", lineHeight: 24 }]}>
        {`${lesson.quiz.length} שאלות קצרות. אם לפחות ${Math.ceil(lesson.quiz.length * PASS)} נכונות מהפעם הראשונה, השיעור מסומן כהושלם וממשיכים הלאה.`}
      </Text>
      <Button title="לענות עכשיו ולדלג" onPress={onStart} />
      <Button outline title="ללמוד קודם" onPress={() => { player.setForm("video"); player.play(); }} />
    </View>
  );
}

export function LessonScreen({ id }: { id?: string }) {
  const c = useColors();
  const lesson = findLesson(id);
  const s = usePlayer();
  const router = useRouter();
  useEffect(() => { player.open(lesson.id); }, [lesson.id]);
  const form = s.form;
  const play: Form = form === "video" ? "video" : "audio";
  const at = position(lesson, play, s);
  const of = total(lesson, play);
  const heard = isHeard(s, lesson.id) || (s.lessonId === lesson.id && s.chapter === lesson.chapters.length - 1 && s.part >= 1);
  const quizzed = isQuizzed(s, lesson.id);
  const [captions, setCaptions] = useState(true);
  const [skipping, setSkipping] = useState<string>();
  const hasFile = !!trackFor(lesson.id, play);

  const reading = isRead(lesson);
  const stage = stageOf(lesson.id);

  return (
    <Screen back title={lesson.title} subtitle={stage ? `שלב ${stage.number} · ${stage.title}` : `${lesson.course} · שיעור ${lesson.number}`}>
      <Segmented<Form> value={form} onChange={player.setForm} options={[
        { key: "video", label: `${reading ? "קריאה" : "סרטון"} · ${minutesText(Math.max(1, Math.round(total(lesson, "video") / 60)))}` },
        ...(lesson.visualOnly || reading ? [] : [{ key: "audio" as Form, label: `שמע · ${minutesText(Math.max(1, Math.round(total(lesson, "audio") / 60)))}` }]),
        { key: "quiz", label: "חידון" },
      ]} />
      {lesson.visualOnly && !reading ? <Note>בשיעור הזה רואים פעולות על המסך, ולכן יש לו רק סרטון (בלי שמע ובלי מצב נסיעה).</Note> : null}
      {lesson.visualOnly && !reading && form === "video" ? <RecordingSoon /> : null}

      {form === "quiz" ? (!lesson.quiz.length ? <Note>לשיעור הזה עוד אין חידון.</Note> : heard || skipping === lesson.id ? <Quiz key={lesson.id} lesson={lesson} skip={skipping === lesson.id} /> : <QuizFirst lesson={lesson} onStart={() => setSkipping(lesson.id)} />) : reading ? (
        <>
          <Reading lesson={lesson} done={quizzed} />
          {quizzed ? <TaskCard lesson={lesson} /> : null}
        </>
      ) : (
        <>
          {form === "video" ? <LessonMedia key={lesson.id} lesson={lesson} form="video" captions={captions} onToggleCaptions={() => setCaptions(x => !x)} /> : <AudioFrame lesson={lesson} />}
          {form === "audio" && hasFile ? <LessonMedia key={lesson.id} lesson={lesson} form="audio" /> : null}
          <View style={{ paddingHorizontal: 20, gap: 18 }}>
            <TimeLine at={at} of={of} />
            <Controls />
          </View>
          <Transcript lesson={lesson} chapter={s.chapter} form={play} />
          {!s.touched ? <Note>[תמשיכי|תמשיך|ממשיכים] מאיפה [שעצרת|שעצרתם]: פרק {s.chapter + 1}, {fmt(at)}.{lesson.visualOnly ? "" : " אפשר לעבור בין סרטון לשמע, והמקום נשמר."}</Note> : null}

          {form === "audio" ? (
              <Press role="link" label="מצב נסיעה" onPress={() => router.push("/drive")} style={{ marginHorizontal: 20 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: c.tint, borderRadius: 14, borderCurve: "continuous", padding: 16 }}>
                  <Icon sf="car" md="directions_car" size={22} color={c.onTint} />
                  <View style={{ flex: 1 }}>
                    <Text style={[type.headline as any, { color: c.onTint }]}>מצב נסיעה</Text>
                    <Text style={[type.footnote as any, { color: c.onTint, opacity: 0.7 }]}>מסך גדול, בלי להקליד, ממשיך ברצף לשיעור הבא</Text>
                  </View>
                  <Icon sf="chevron.forward" md="chevron_left" size={14} color={c.onTint} />
                </View>
              </Press>
          ) : null}

          <View style={{ gap: 4 }}>
            <Text style={[type.headline as any, { color: c.label, fontFamily: font.display, fontSize: 21, paddingHorizontal: 20 }]}>הפרקים</Text>
            <Chapters lesson={lesson} form={play} current={s.chapter} onJump={i => { player.jump(i); player.play(); }}
              onWatch={i => { player.setForm("video"); player.jump(i); }} />
          </View>

          {quizzed ? <TaskCard lesson={lesson} /> : !heard ? (
            <Note>[כבר מכירה|כבר מכיר|כבר מכירים] את הנושא? אפשר לפתוח את ״חידון״ למעלה, להוכיח ולדלג.</Note>
          ) : (
            <Press onPress={() => player.setForm("quiz")} label="לבדוק את עצמי בחידון" style={{ marginHorizontal: 20 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: c.cell, borderRadius: 14, borderCurve: "continuous", padding: 16, boxShadow: c.shadow }}>
                <Icon sf="checklist" md="quiz" size={22} color={c.label} />
                <View style={{ flex: 1 }}>
                  <Text style={[type.headline as any, { color: c.label }]}>לבדוק את עצמי</Text>
                  <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>{lesson.quiz.length} שאלות קצרות, בערך 2 דקות</Text>
                </View>
                <Icon sf="chevron.forward" md="chevron_left" size={14} color={c.tertiaryLabel} />
              </View>
            </Press>
          )}
        </>
      )}
      {lesson.open && form !== "quiz" ? <Section header="לעשות את זה עכשיו"><Row title={lesson.open.title} subtitle={lesson.open.line} sf="text.bubble" md="chat" href={lesson.open.href as any} /></Section> : null}
      {lesson.facts && form !== "quiz" ? <Facts facts={lesson.facts} /> : null}
    </Screen>
  );
}

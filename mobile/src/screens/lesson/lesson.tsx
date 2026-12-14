// One lesson in three forms: video (to see), audio (to hear on the way) and a quiz (to check).
// The same chapters in every form, and the place is kept: switching from video to audio continues in the same chapter.
// The quiz comes in addition to the lesson, never instead of it: it opens once the video or audio was played to the end.
// A visual lesson (lesson.visualOnly: screen demos, tools) has no audio form and no drive mode, only video and quiz.
// See docs/learning-formats.md. Demo only: the players are drawn, a timer moves the time.
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Segmented } from "@/components/segmented";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { Note } from "@/components/form";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { findLesson, fmt, type Lesson } from "@/data/lessons";
import { isHeard, isQuizzed, player, position, total, usePlayer, type Form } from "./player";
import { Chapters, TaskCard, TimeLine } from "./parts";
import { Quiz } from "./quiz";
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

// a 16:9 frame standing in for the video: the chapter's slide, drawn like the brand's lesson decks
function VideoFrame({ lesson }: { lesson: Lesson }) {
  const s = usePlayer();
  const ch = lesson.chapters[s.chapter];
  return (
    <View style={{ marginHorizontal: 20, aspectRatio: 16 / 9, borderRadius: 14, borderCurve: "continuous", overflow: "hidden", backgroundColor: "#2a231d", padding: 18, justifyContent: "space-between" }}>
      <Text style={{ fontFamily: font.numMedium, fontSize: 10, letterSpacing: 2, color: "rgba(255,253,250,0.55)" }}>LESSON {lesson.number} · {String(s.chapter + 1).padStart(2, "0")}</Text>
      <View style={{ gap: 6 }}>
        <Text style={{ fontFamily: font.display, fontSize: 22, lineHeight: 27, color: "#fffdfa", writingDirection: "rtl" }}>{ch.title}</Text>
        {ch.slide.map(line => <Text key={line} style={{ fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: "rgba(255,253,250,0.8)", writingDirection: "rtl" }}>{line}</Text>)}
      </View>
      <Press onPress={player.toggle} label={s.playing ? "עצירה" : "ניגון"} style={{ position: "absolute", bottom: 14, left: 14 }}>
        <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,253,250,0.16)", alignItems: "center", justifyContent: "center" }}>
          <Icon sf={s.playing ? "pause.fill" : "play.fill"} md={s.playing ? "pause" : "play_arrow"} size={18} color="#fffdfa" />
        </View>
      </Press>
    </View>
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
          <Icon sf="headphones" md="headphones" size={28} color={c.accent} />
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
      <Text style={[type.footnote as any, { color: c.accent, fontFamily: font.bold }]}>מה אומרים בפרק</Text>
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

// before the lesson was played to the end, the quiz waits: it checks what was learned, it does not replace it
function QuizLocked({ lesson }: { lesson: Lesson }) {
  const c = useColors();
  return (
    <View style={{ marginHorizontal: 20, gap: 14, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", padding: 20, boxShadow: c.shadow }}>
      <Icon sf="lock" md="lock" size={24} color={c.accent} />
      <Text style={[type.title3 as any, { color: c.label, writingDirection: "rtl" }]}>החידון נפתח בסוף השיעור</Text>
      <Text style={[type.callout as any, { color: c.secondaryLabel, writingDirection: "rtl", lineHeight: 24 }]}>
        {lesson.visualOnly
          ? "החידון בא בנוסף לסרטון, לא במקומו. צופים בשיעור עד הסוף, ואז בודקים את עצמכם."
          : "החידון בא בנוסף לסרטון או לשמע, לא במקומם. מסיימים את השיעור באחת הצורות, ואז בודקים את עצמכם."}
      </Text>
      <Press onPress={() => { player.setForm("video"); player.play(); }} label="להמשיך לצפות">
        <View style={{ alignSelf: "flex-start", backgroundColor: c.tint, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 18 }}>
          <Text style={[type.headline as any, { color: c.onTint }]}>להמשיך את השיעור</Text>
        </View>
      </Press>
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
  const hasFile = !!trackFor(lesson.id, play);

  return (
    <Screen back title={lesson.title} subtitle={`${lesson.course} · שיעור ${lesson.number}`}>
      <Segmented<Form> value={form} onChange={player.setForm} options={[
        { key: "video", label: `סרטון · ${Math.round(total(lesson, "video") / 60)} דק'` },
        ...(lesson.visualOnly ? [] : [{ key: "audio" as Form, label: `שמע · ${Math.round(total(lesson, "audio") / 60)} דק'` }]),
        { key: "quiz", label: heard ? `חידון · ${lesson.quiz.length} שאלות` : "חידון · אחרי השיעור" },
      ]} />
      {lesson.visualOnly ? <Note>בשיעור הזה רואים פעולות על המסך, ולכן יש לו רק סרטון (בלי שמע ובלי מצב נסיעה).</Note> : null}
      {lesson.visualOnly && form === "video" ? <RecordingSoon /> : null}

      {form === "quiz" ? (heard ? <Quiz lesson={lesson} /> : <QuizLocked lesson={lesson} />) : (
        <>
          {/* a produced lesson plays its real file (media.tsx); the others still show the drawn frame */}
          {form === "video" ? (hasFile ? <LessonMedia key={lesson.id} lesson={lesson} form="video" captions={captions} onToggleCaptions={() => setCaptions(x => !x)} /> : <VideoFrame lesson={lesson} />) : <AudioFrame lesson={lesson} />}
          {form === "audio" && hasFile ? <LessonMedia key={lesson.id} lesson={lesson} form="audio" /> : null}
          <View style={{ paddingHorizontal: 20, gap: 18 }}>
            <TimeLine at={at} of={of} />
            <Controls />
          </View>
          <Transcript lesson={lesson} chapter={s.chapter} form={play} />
          {!s.touched ? <Note>ממשיכים מאיפה שעצרתם: פרק {s.chapter + 1}, {fmt(at)}.{lesson.visualOnly ? "" : " אפשר לעבור בין סרטון לשמע, והמקום נשמר."}</Note> : null}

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
            <Note>החידון נפתח בסוף השיעור. הוא בא בנוסף לצפייה או להאזנה, לא במקומן.</Note>
          ) : (
            <Press onPress={() => player.setForm("quiz")} label="לבדוק את עצמי בחידון" style={{ marginHorizontal: 20 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: c.cell, borderRadius: 14, borderCurve: "continuous", padding: 16, boxShadow: c.shadow }}>
                <Icon sf="checklist" md="quiz" size={22} color={c.accent} />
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
    </Screen>
  );
}

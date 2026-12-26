// The lesson quiz, Duolingo-style: one short question at a time, a "check" button, feedback right away.
// A wrong answer gets a gentle "almost" with the reason, and the question comes back at the end until it is right.
// No hearts and no penalty: the audience is afraid of failing, so the quiz encourages instead of locking.
// At the end: the result, the streak for this week (Sunday to Saturday) and one task for today.
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { Press, tap } from "@/components/press";
import { Progress } from "@/components/progress";
import { Button, Buttons } from "@/components/form";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import type { Lesson, Question } from "@/data/lessons";
import { Streak, TaskCard } from "./parts";
import { player } from "./player";
import { outOf } from "@/data/format";

function Option({ text, on, state, onPress }: { text: string; on: boolean; state?: "right" | "wrong"; onPress?: () => void }) {
  const c = useColors();
  const border = state === "right" ? c.green : state === "wrong" ? c.orange : on ? c.label : c.separator;
  return (
    <Press onPress={onPress} label={text}>
      <View style={{ backgroundColor: c.cell, borderRadius: 14, borderCurve: "continuous", borderWidth: on || state ? 2 : 1, borderColor: border, paddingVertical: 14, paddingHorizontal: 16 }}>
        <Text style={[type.body as any, { color: c.label, writingDirection: "rtl", fontFamily: on ? font.medium : font.regular }]}>{text}</Text>
      </View>
    </Press>
  );
}

// shuffle once per question, the same way every time (so the demo is predictable)
const shuffled = (parts: string[]) => parts.map((p, i) => ({ p, i })).sort((a, b) => ((a.i * 7 + 3) % parts.length) - ((b.i * 7 + 3) % parts.length));

function Body({ q, pick, setPick, order, setOrder, checked }: {
  q: Question; pick?: number; setPick: (n: number) => void; order: number[]; setOrder: (o: number[]) => void; checked?: boolean;
}) {
  const c = useColors();
  if (q.kind === "truefalse") {
    return (
      <View style={{ flexDirection: "row", gap: 10 }}>
        {["נכון", "לא נכון"].map((t, i) => (
          <View key={t} style={{ flex: 1 }}><Option text={t} on={pick === i} onPress={checked ? undefined : () => setPick(i)} /></View>
        ))}
      </View>
    );
  }
  if (q.kind === "order") {
    const pool = shuffled(q.parts).filter(x => !order.includes(x.i));
    return (
      <View style={{ gap: 14 }}>
        <View style={{ minHeight: 120, gap: 8, padding: 10, borderRadius: 14, borderWidth: 1, borderStyle: "dashed", borderColor: c.separator }}>
          {order.length === 0 ? <Text style={[type.subhead as any, { color: c.tertiaryLabel, padding: 6 }]}>[לחצי|לחץ|לוחצים] על החלקים לפי הסדר</Text> : null}
          {order.map((i, n) => (
            <Press key={i} onPress={checked ? undefined : () => setOrder(order.filter(x => x !== i))} label={q.parts[i]}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: c.cell, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, boxShadow: c.shadow }}>
                <Text style={{ fontFamily: font.numMedium, fontSize: 14, color: c.secondaryLabel }}>{n + 1}</Text>
                <Text style={[type.body as any, { color: c.label }]}>{q.parts[i]}</Text>
              </View>
            </Press>
          ))}
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {pool.map(x => (
            <Press key={x.i} onPress={() => { tap(); setOrder([...order, x.i]); }} label={x.p}>
              <View style={{ borderRadius: 14, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: c.cell, borderWidth: 1, borderColor: c.separator }}>
                <Text style={{ fontFamily: font.medium, fontSize: 15, color: c.label }}>{x.p}</Text>
              </View>
            </Press>
          ))}
        </View>
      </View>
    );
  }
  return (
    <View style={{ gap: 10 }}>
      {q.options.map((o, i) => <Option key={o} text={o} on={pick === i} onPress={checked ? undefined : () => setPick(i)} />)}
    </View>
  );
}

const isRight = (q: Question, pick: number | undefined, order: number[]) =>
  q.kind === "truefalse" ? (pick === 0) === q.answer
  : q.kind === "order" ? order.length === q.parts.length && order.every((x, i) => x === i)
  : pick === q.answer;

const praise = ["בדיוק!", "יפה מאוד!", "נכון!", "מעולה!"];

// skip: the lesson was not played, the user wants to show they already know it. Four of five right the first time completes
// the lesson; less than that, the lesson is recommended.
export const PASS = 0.8;
export function Quiz({ lesson, skip: before }: { lesson: Lesson; skip?: boolean }) {
  const c = useColors();
  const [skip] = useState(!!before);
  const [queue, setQueue] = useState(() => lesson.quiz.map((_, i) => i));
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState<number>();
  const [order, setOrder] = useState<number[]>([]);
  const [result, setResult] = useState<"right" | "wrong">();
  const [missed, setMissed] = useState<Set<number>>(new Set());

  const n = lesson.quiz.length;
  const over = step >= queue.length;
  const passed = (n - missed.size) / n >= PASS;
  // the lesson is complete once it was heard and its quiz finished, or once the quiz was passed first
  useEffect(() => {
    if (!over) return;
    if (!skip) player.quizDone(lesson.id);
    else if (passed) player.passed(lesson.id);
  }, [over, lesson.id, skip, passed]);
  if (over) {
    const score = n - missed.size;
    return (
      <Animated.View entering={FadeInDown.duration(380)} style={{ gap: 22 }}>
        <View style={{ paddingHorizontal: 20, gap: 6 }}>
          <Text style={{ fontFamily: font.numLight, fontSize: 44, lineHeight: 50, color: c.label }}>{outOf(score, n)}</Text>
          <Text style={[type.title2 as any, { color: c.label }]}>{skip && passed ? "זה כבר מוכר לך. השיעור סומן כהושלם" : score === n ? "הכול נכון מהפעם הראשונה!" : skip ? "כאן השיעור יכול לעזור" : "סיימת את החידון!"}</Text>
          <Text style={[type.callout as any, { color: c.secondaryLabel }]}>
            {missed.size ? `${missed.size === 1 ? "שאלה אחת הייתה צריכה" : `${missed.size} שאלות היו צריכות`} עוד ניסיון, ובסוף ענית נכון על כולן. ככה לומדים.` : "השיעור הזה אצלך ביד."}
          </Text>
        </View>
        {skip && !passed ? <Buttons><Button flex title="לצפות בשיעור" onPress={() => { player.setForm("video"); player.play(); }} /></Buttons> : <><Streak extra={1} /><TaskCard lesson={lesson} /></>}
        <Buttons>
          <Button flex outline title="עוד פעם" onPress={() => { setQueue(lesson.quiz.map((_, i) => i)); setStep(0); setMissed(new Set()); setPick(undefined); setOrder([]); setResult(undefined); }} />
        </Buttons>
      </Animated.View>
    );
  }

  const qi = queue[step];
  const q = lesson.quiz[qi];
  const ready = q.kind === "order" ? order.length === q.parts.length : pick !== undefined;
  const again = step >= n;

  const check = () => {
    const ok = isRight(q, pick, order);
    tap();
    setResult(ok ? "right" : "wrong");
    if (!ok) { setMissed(new Set(missed).add(qi)); setQueue([...queue, qi]); }
  };
  const next = () => { setStep(step + 1); setPick(undefined); setOrder([]); setResult(undefined); };

  return (
    <View style={{ gap: 20 }}>
      <View style={{ paddingHorizontal: 20, gap: 8 }}>
        <Progress value={Math.min(step, n) / n} />
        <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>
          {again ? "עוד ניסיון על שאלה מקודם" : `שאלה ${step + 1} מתוך ${n}`}
        </Text>
      </View>
      <Animated.View key={step} entering={FadeIn.duration(250)} style={{ paddingHorizontal: 16, gap: 18 }}>
        <Text style={{ fontFamily: font.display, fontSize: 24, lineHeight: 30, color: c.label, writingDirection: "rtl", paddingHorizontal: 4 }}>{q.q}</Text>
        <Body q={q} pick={pick} setPick={setPick} order={order} setOrder={setOrder} checked={!!result} />
      </Animated.View>

      {result ? (
        <Animated.View entering={FadeInDown.duration(250)} style={{ marginHorizontal: 20, borderRadius: 14, borderCurve: "continuous", padding: 18, gap: 12, backgroundColor: result === "right" ? c.sage : c.sand }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon sf={result === "right" ? "checkmark.circle.fill" : "arrow.uturn.backward.circle.fill"} md={result === "right" ? "check_circle" : "replay"} size={22} color={result === "right" ? c.sageInk : c.sandInk} />
            <Text style={[type.headline as any, { color: result === "right" ? c.sageInk : c.sandInk }]}>
              {result === "right" ? praise[step % praise.length] : "כמעט. נחזור לזה בסוף."}
            </Text>
          </View>
          <Text style={[type.callout as any, { color: c.label, writingDirection: "rtl" }]}>{q.why}</Text>
          <Press onPress={next} label="[תמשיכי|תמשיך|ממשיכים]">
            <View style={{ backgroundColor: c.tint, borderRadius: 14, paddingVertical: 13, alignItems: "center" }}>
              <Text style={[type.headline as any, { color: c.onTint }]}>[תמשיכי|תמשיך|ממשיכים]</Text>
            </View>
          </Press>
        </Animated.View>
      ) : (
        <View style={{ paddingHorizontal: 16 }}>
          <Press onPress={ready ? check : undefined} label="בדיקה">
            <View style={{ backgroundColor: ready ? c.tint : c.fill, borderRadius: 14, paddingVertical: 14, alignItems: "center" }}>
              <Text style={[type.headline as any, { color: ready ? c.onTint : c.tertiaryLabel }]}>בדיקה</Text>
            </View>
          </Press>
        </View>
      )}
    </View>
  );
}

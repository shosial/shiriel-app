// "לבנות אסטרטגיה עם Si": one question at a time, a page of the answers, two or three directions the student chooses from,
// and the written strategy, where every part can be corrected (data/strategy.ts).
import { useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { Text, TextInput } from "@/components/text";
import { useRouter } from "expo-router";
import * as Linking from "expo-linking";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons, Field, Fields, Note } from "@/components/form";
import { Icon } from "@/components/icon";
import { Press } from "@/components/press";
import { Progress } from "@/components/progress";
import { UsageMeter } from "@/components/usage";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { answered, answersText, connected, parts, planText, questions, saveAnswer, si, SiError, strategy, UNKNOWN, type Part } from "@/data/strategy";
import { findLesson } from "@/data/lessons";
import { useUsage } from "@/data/usage";
import { whatsappUrl } from "@/data/whatsapp";
import { minutesText, outOf } from "@/data/format";

const rtl = { writingDirection: "rtl" as const };

function Box({ children, soft }: { children: ReactNode; soft?: boolean }) {
  const c = useColors();
  return <View style={{ marginHorizontal: 20, backgroundColor: soft ? c.soft : c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: soft ? 0 : 1, borderColor: c.separator, padding: 18, gap: 10 }}>{children}</View>;
}

// a quiet text button, for the second choice on a screen
function Quiet({ title, onPress }: { title: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Press label={title} onPress={onPress} style={{ alignSelf: "flex-start", paddingHorizontal: 20 }}>
      <Text style={[type.callout as any, { color: c.label, textDecorationLine: "underline", paddingVertical: 8 }]}>{title}</Text>
    </Press>
  );
}

// runs one request to Si: what it is doing now, and what went wrong in plain words
function useSi() {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const run = async (label: string, work: () => Promise<unknown>) => {
    if (busy) return false;
    setBusy(label); setError("");
    try { await work(); return true; } catch (e) { setError(e instanceof SiError ? e.message : "משהו השתבש בדרך. מה שכתבת שמור, ואפשר לנסות שוב."); return false; } finally { setBusy(""); }
  };
  return { busy, error, run };
}
type Si = ReturnType<typeof useSi>;

function Status({ busy, error }: { busy: string; error: string }) {
  const c = useColors();
  if (!busy && !error) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 20 }}>
      {busy ? <ActivityIndicator color={c.label} /> : null}
      <Text style={[type.body as any, rtl, { color: c.label, flex: 1 }]}>{busy || error}</Text>
    </View>
  );
}

function Intro() {
  const c = useColors();
  const { answers } = strategy.useStore();
  const n = answered(answers);
  const how = ["[תעני|תענה|עונים] על שמונה שאלות על העסק שלך", "Si מציע שניים או שלושה כיוונים", "הבחירה בכיוון היא שלך", "מקבלים עמוד אחד: הצעה, קהל, מסר, תוכן, פנייה, מחיר ושבוע ראשון"];
  return (
    <>
      <Box>
        {how.map((t, i) => (
          <View key={t} style={{ flexDirection: "row", gap: 12 }}>
            <Text style={{ fontFamily: font.bold, fontSize: 17, lineHeight: 26, color: c.label, width: 18 }}>{i + 1}</Text>
            <Text style={[type.body as any, rtl, { color: c.label, flex: 1, lineHeight: 26 }]}>{t}</Text>
          </View>
        ))}
      </Box>
      {connected ? null : <NotYet />}
      <Buttons><Button flex title={n ? "להמשיך מאיפה שעצרנו" : "להתחיל"} onPress={() => strategy.set({ step: n === questions.length ? "review" : "ask", editing: false, at: Math.max(0, questions.findIndex(q => !answers[q.key])) })} /></Buttons>
      <Note>אפשר לעצור באמצע ולחזור. התשובות נשמרות במכשיר הזה, בלי פרטים אישיים של לקוחות.</Note>
    </>
  );
}

function NotYet() {
  const c = useColors();
  return (
    <Box soft>
      <Text style={[type.headline as any, rtl, { color: c.onSoft }]}>הכתיבה עוד לא מחוברת</Text>
      <Text style={[type.callout as any, rtl, { color: c.onSoft, lineHeight: 24 }]}>כבר אפשר לענות על השאלות ולשמור. הכיוונים והאסטרטגיה הכתובה ייפתחו כאן כשהסוכן יחובר, ואז [תמשיכי|תמשיך|ממשיכים] מאותן תשובות.</Text>
    </Box>
  );
}

function Ask() {
  const c = useColors();
  const { at, answers, editing } = strategy.useStore();
  const q = questions[at];
  const [text, setText] = useState(answers[q.key] === UNKNOWN ? "" : answers[q.key] ?? "");
  const next = (value: string) => {
    saveAnswer(q.key, value);
    const last = editing || at === questions.length - 1;
    strategy.set(last ? { step: "review", editing: false } : { at: at + 1 });
  };
  // what was typed is kept also when one goes back
  const back = () => { if (text.trim()) saveAnswer(q.key, text); strategy.set(editing ? { step: "review", editing: false } : at ? { at: at - 1 } : { step: "intro" }); };
  return (
    <>
      <View style={{ paddingHorizontal: 20, gap: 8 }}>
        <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{`שאלה ${outOf(at + 1, questions.length)}`}</Text>
        <Progress value={(at + 1) / questions.length} />
      </View>
      <View style={{ paddingHorizontal: 20, gap: 14 }}>
        <Text accessibilityRole="header" style={[type.section as any, rtl, { color: c.label }]}>{q.title}</Text>
        <Text style={[type.body as any, rtl, { color: c.label, lineHeight: 28, fontSize: 18 }]}>{q.question}</Text>
        <TextInput value={text} onChangeText={setText} multiline maxLength={3000} placeholder={q.hint} placeholderTextColor={c.secondaryLabel} accessibilityLabel={q.question}
          style={[type.body as any, rtl, { backgroundColor: c.cell, borderRadius: 16, borderWidth: 1, borderColor: c.separator, padding: 16, minHeight: 150, textAlign: "right", textAlignVertical: "top", color: c.label, lineHeight: 26 }]} />
      </View>
      <View style={{ gap: 8 }}>
        <Buttons>
          <Button outline title="חזרה" onPress={back} />
          <Button flex title={editing ? "לשמור" : "להמשיך"} onPress={() => next(text.trim() || UNKNOWN)} />
        </Buttons>
        <Note>{text.trim() ? "נשמר כשממשיכים." : "אין עדיין תשובה? [תמשיכי|תמשיך|ממשיכים], ונסמן שזה עוד לא ידוע."}</Note>
      </View>
    </>
  );
}

function Review({ busy, error, run }: Si) {
  const router = useRouter();
  const { answers, directions, plan, more, checked } = strategy.useStore();
  const { over } = useUsage();
  const lesson = findLesson("strategy-7");
  // first what is missing, and with nothing to ask, straight to the directions
  const start = () => {
    if (more.some(m => !m.answer.trim())) return strategy.set({ step: "clarify" });
    run("קורא את התשובות ובודק מה חסר", async () => { if (checked || !(await si.clarify())) await si.directions(); });
  };
  return (
    <>
      <Section header="התשובות שלך" footer="לחיצה על שורה פותחת אותה לתיקון.">
        {questions.map((q, i) => <Row key={q.key} title={q.title} subtitle={answers[q.key]} onPress={() => { if (!busy) strategy.set({ step: "ask", at: i, editing: true }); }} />)}
      </Section>
      {connected ? (
        <>
          <Status busy={busy} error={error} />
          {busy ? null : plan ? <Buttons><Button flex title="לאסטרטגיה שלי" onPress={() => strategy.set({ step: "plan" })} /></Buttons>
            : directions ? <Buttons><Button flex title="לכיוונים" onPress={() => strategy.set({ step: "choose" })} /></Buttons>
            : over ? null : <Buttons><Button flex title="להמשיך לכיוונים" onPress={start} /></Buttons>}
          <Note>אסטרטגיה שלמה צורכת בדרך כלל שלוש שאלות מהמכסה, ועוד אחת על כל תיקון.</Note>
          <UsageMeter />
        </>
      ) : (
        <>
          <NotYet />
          <Section header="בינתיים אפשר לכתוב לבד" footer="התשובות שלך הן חומר הגלם. בשיעור רואים איך מחברים אותן לעמוד אחד.">
            <Row title={lesson.title} subtitle={lesson.course} onPress={() => router.push(`/lesson/${lesson.id}`)} />
            <Row title="אסטרטגיה בעמוד אחד" subtitle="טופס קצר בתיק העבודות" onPress={() => router.push("/asset/strategy")} />
          </Section>
        </>
      )}
      <Buttons><Button outline flex title="לשלוח את התשובות בוואטסאפ" sf="message" md="chat" onPress={() => Linking.openURL(whatsappUrl(answersText(answers)))} /></Buttons>
      <StartOver />
    </>
  );
}

// asks once more, because it erases what was written
function StartOver() {
  const [sure, setSure] = useState(false);
  if (!sure) return <Quiet title="להתחיל מחדש" onPress={() => setSure(true)} />;
  return (
    <View style={{ gap: 10 }}>
      <Note>התשובות והאסטרטגיה יימחקו מהמכשיר הזה.</Note>
      <Buttons><Button title="למחוק ולהתחיל" onPress={strategy.reset} /><Button outline title="להשאיר" onPress={() => setSure(false)} /></Buttons>
    </View>
  );
}

function Clarify({ busy, error, run }: Si) {
  const { more } = strategy.useStore();
  const { over } = useUsage();
  const set = (i: number, answer: string) => strategy.set({ more: strategy.get().more.map((m, j) => (j === i ? { ...m, answer } : m)) });
  const go = () => {
    strategy.set({ more: strategy.get().more.map(m => ({ ...m, answer: m.answer.trim() || UNKNOWN })) });
    run("מחבר את כל התשובות לאבחון אחד", si.directions);
  };
  return (
    <>
      <Fields header="עוד כמה דברים קטנים" footer="אפשר להשאיר ריק מה שעוד לא ידוע.">
        {more.map((m, i) => <Field key={m.question} label={m.question} value={m.answer} onChange={v => set(i, v)} multiline last={i === more.length - 1} />)}
      </Fields>
      <Status busy={busy} error={error} />
      {busy || over ? null : <Buttons><Button outline title="לתשובות" onPress={() => strategy.set({ step: "review" })} /><Button flex title="לראות כיוונים" onPress={go} /></Buttons>}
      {over ? <UsageMeter /> : null}
    </>
  );
}

function Choose({ busy, error, run }: Si) {
  const c = useColors();
  const { directions: d, pick, own } = strategy.useStore();
  const { over } = useUsage();
  if (!d) return null;
  return (
    <>
      <Note>{d.summary}</Note>
      <View accessibilityRole="radiogroup" style={{ gap: 12 }}>
        {d.options.map((o, i) => {
          const on = i === pick;
          return (
            <Pressable key={o.title} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => { if (!busy) strategy.set({ pick: i }); }}
              style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 18, borderCurve: "continuous", borderWidth: 2, borderColor: on ? c.tint : c.separator, padding: 18, gap: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Icon sf={on ? "checkmark.circle.fill" : "circle"} md={on ? "check_circle" : "radio_button_unchecked"} size={24} color={on ? c.tint : c.tertiaryLabel} />
                <Text style={[type.headline as any, rtl, { color: c.label, flex: 1 }]}>{o.title}</Text>
              </View>
              {i === d.best ? <Text style={[type.subhead as any, rtl, { color: c.label, fontFamily: font.bold }]}>{`ההמלצה של Si: ${d.bestWhy}`}</Text> : null}
              <Line label="למה" text={o.evidence} />
              <Line label="המספר" text={o.number} />
              <Line label="ההצעה" text={o.offer} />
              <Line label="החיסרון" text={o.risk} />
            </Pressable>
          );
        })}
      </View>
      <Fields header="משהו לא מדויק?" footer="לא חובה. מה שכתוב כאן קודם למה ש-Si הציע.">
        <Field label="התיקון שלך לכיוון" value={own} onChange={v => strategy.set({ own: v })} multiline last />
      </Fields>
      <Status busy={busy} error={error} />
      {busy || over ? null : <Buttons><Button outline title="לתשובות" onPress={() => strategy.set({ step: "review" })} /><Button flex title="זה הכיוון שלי" onPress={() => run("כותב את האסטרטגיה. זה לוקח דקה או שתיים", si.plan)} /></Buttons>}
      {over ? <UsageMeter /> : null}
    </>
  );
}

function Line({ label, text }: { label: string; text: string | string[] }) {
  const c = useColors();
  return (
    <View style={{ gap: 2 }}>
      {label ? <Text style={[type.footnote as any, rtl, { color: c.secondaryLabel }]}>{label}</Text> : null}
      {(Array.isArray(text) ? text : [text]).map((t, i) => <Text key={i} selectable style={[type.body as any, rtl, { color: c.label, lineHeight: 25, paddingBottom: Array.isArray(text) ? 6 : 0 }]}>{t}</Text>)}
    </View>
  );
}

function PartBox({ part, busy, error, run }: Si & { part: Part }) {
  const c = useColors();
  const { over } = useUsage();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const send = async () => { if (text.trim() && await run("מתקן לפי מה שכתבת", () => si.fix(part.key, text.trim()))) { setOpen(false); setText(""); } };
  return (
    <Box>
      <Text accessibilityRole="header" style={[type.section as any, rtl, { color: c.label }]}>{part.title}</Text>
      {part.rows.map(([l, v], i) => <Line key={i} label={l} text={v} />)}
      {open ? (
        <View style={{ gap: 10 }}>
          <Field label="מה לא מדויק כאן?" onChange={setText} multiline last />
          <Status busy={busy} error={error} />
          {busy ? null : <View style={{ flexDirection: "row", gap: 10 }}>{over ? null : <Button title="לתקן" onPress={send} />}<Button outline title="לסגור" onPress={() => setOpen(false)} /></View>}
          {over ? <Text style={[type.subhead as any, rtl, { color: c.secondaryLabel }]}>המכסה נגמרה להיום. אפשר לתקן כשהיא מתחדשת.</Text> : null}
        </View>
      ) : (
        <Press label={`[תתקני|תתקן|לתקן] את החלק ${part.title}`} onPress={() => setOpen(true)} style={{ alignSelf: "flex-start" }}>
          <Text style={[type.callout as any, { color: c.label, textDecorationLine: "underline", paddingVertical: 8 }]}>לא מדויק? לתקן</Text>
        </Press>
      )}
    </Box>
  );
}

function Written(props: Si) {
  const c = useColors();
  const { plan, done } = strategy.useStore();
  if (!plan) return null;
  const toggle = (i: number) => strategy.set({ done: done.includes(i) ? done.filter(x => x !== i) : [...done, i] });
  return (
    <>
      <View style={{ paddingHorizontal: 20 }}><Text style={{ ...rtl, fontFamily: font.display, fontSize: 25, lineHeight: 33, color: c.label }}>{plan.headline}</Text></View>
      <Box>
        <Text accessibilityRole="header" style={[type.section as any, rtl, { color: c.label }]}>השבוע הקרוב</Text>
        {plan.week.map((w, i) => {
          const on = done.includes(i);
          return (
            <Pressable key={i} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => toggle(i)} style={{ flexDirection: "row", gap: 12, paddingVertical: 8, minHeight: 44 }}>
              <Icon sf={on ? "checkmark.circle.fill" : "circle"} md={on ? "check_circle" : "radio_button_unchecked"} size={24} color={on ? c.accent : c.tertiaryLabel} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[type.body as any, rtl, { color: c.label, textDecorationLine: on ? "line-through" : "none" }]}>{w.do}</Text>
                <Text style={[type.subhead as any, rtl, { color: c.secondaryLabel }]}>{`${w.day}, ${minutesText(w.minutes)}`}</Text>
              </View>
            </Pressable>
          );
        })}
      </Box>
      {parts(plan).map(p => <PartBox key={p.key} part={p} {...props} />)}
      <Note>יעד הוא מה שמכוונים אליו ובודקים, לא הבטחה. כדאי לעבור על כל שורה לפני שמשתמשים בה.</Note>
      <Buttons><Button flex title="לשלוח בוואטסאפ" sf="message" md="chat" onPress={() => Linking.openURL(whatsappUrl(planText(plan)))} /></Buttons>
      <Quiet title="לבחור כיוון אחר" onPress={() => strategy.set({ step: "choose" })} />
      <Quiet title="לתשובות שלי" onPress={() => strategy.set({ step: "review" })} />
    </>
  );
}

export function StrategyScreen() {
  const { step, at } = strategy.useStore();
  const state = useSi();
  const subtitle = { intro: "עמוד אחד לעסק שלך, מתוך התשובות שלך.", ask: undefined, review: "כל מה שסיפרת על העסק.", clarify: undefined, choose: "הכיוון הוא בחירה שלך.", plan: "האסטרטגיה שלך" }[step];
  return (
    <Screen back title="לבנות אסטרטגיה עם Si" subtitle={subtitle}>
      {step === "intro" ? <Intro /> : step === "ask" ? <Ask key={at} /> : step === "review" ? <Review {...state} /> : step === "clarify" ? <Clarify {...state} /> : step === "choose" ? <Choose {...state} /> : <Written {...state} />}
    </Screen>
  );
}

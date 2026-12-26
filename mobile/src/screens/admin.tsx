// "ניהול המערכת": the team dashboard (17.12.2026, was the "מעקב" list). A team member switches between seeing the
// app as a student and seeing it as the team. As the team: the numbers at a glance, where students are on the path,
// what waits for an answer (mentor questions, calls to analyze), students and their progress, payments and access
// (Morning), and the tools (contract, the assistant's material, backups, the team).
// Privacy (as in the academy system): the team sees progress, calls and analyses, never the students' clients'
// names, phones or private notes; clients show as numbers only.
import { useEffect, useState } from "react";
import { Pressable, useWindowDimensions, View } from "react-native";
import { Text, TextInput } from "@/components/text";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Segmented } from "@/components/segmented";
import { Button, Done } from "@/components/form";
import { Icon } from "@/components/icon";
import { Press } from "@/components/press";
import { useColors, heroFill, lift, type Palette } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { setViewAs } from "@/theme/look";
import { training as stages } from "@/data/training";
import { planName } from "@/data/plans";
import { kpis, payments, requests, stageCounts, stateLabel, team, teamStudents, type StudentRow } from "@/data/team";
import { callsText, clientsText, streakText } from "@/data/format";

type Tab = "overview" | "students" | "requests" | "payments" | "more";

const template = `ניתוח שיחה - [שם הליד] ([נסגרה / לא נסגרה / סגירה חלקית])
חלק 1 - דמוגרפיה
מצב משפחתי: / גיל: / מגורים: / עבודה:
חלק 2 - היכרות מעמיקה
כאבים: / מה רוצה: / פחדים: / אמונות מגבילות:
…
חלק 8 - מה שעלה בשיחה ולא נכלל`;

// the two ways to look at the app: as the team (this screen) or as a student (the app itself)
function ViewSwitch() {
  const c = useColors();
  const router = useRouter();
  const opt = (on: boolean, label: string, sf: string, md: string, onPress?: () => void) => (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: on }}
      style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 11, borderRadius: 14, backgroundColor: on ? c.tint : "transparent" }}>
      <Icon sf={sf} md={md} size={18} color={on ? c.onTint : c.secondaryLabel} />
      <Text style={{ fontFamily: font.bold, fontSize: 15, color: on ? c.onTint : c.secondaryLabel }}>{label}</Text>
    </Pressable>
  );
  return (
    <View accessibilityRole="tablist" style={{ marginHorizontal: 20, flexDirection: "row", padding: 4, borderRadius: 18, backgroundColor: c.cell, borderWidth: 1, borderColor: c.separator, ...lift(c) }}>
      {opt(true, "צוות ניהול", "person.2", "groups")}
      {opt(false, "תצוגת תלמיד", "iphone", "smartphone", () => { setViewAs("student"); router.navigate("/"); })}
    </View>
  );
}

function Chip({ text, color, bg }: { text: string; color: any; bg: any }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, alignSelf: "flex-start" }}>
      <Text style={{ fontFamily: font.bold, fontSize: 14, color }}>{text}</Text>
    </View>
  );
}

function stateChip(c: Palette, s: StudentRow["state"]) {
  const tone = s === "active" ? [c.sageInk, c.sage] : s === "new" ? [c.blushInk, c.blush] : s === "stuck" ? [c.sandInk, c.sand] : [c.secondaryLabel, c.fill];
  return <Chip text={stateLabel[s]} color={tone[0]} bg={tone[1]} />;
}

function Bar({ value, color }: { value: number; color: any }) {
  const c = useColors();
  return (
    <View style={{ height: 5, borderRadius: 3, backgroundColor: c.fill, flexDirection: "row" }}>
      <View style={{ width: `${Math.max(0.03, Math.min(1, value)) * 100}%`, borderRadius: 3, backgroundColor: color }} />
    </View>
  );
}

function Kpis({ go }: { go: (t: Tab) => void }) {
  const c = useColors();
  const { width } = useWindowDimensions();
  return (
    <View style={{ marginHorizontal: 20, flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
      {kpis.map((k, i) => {
        const hero = i === 0;
        return (
          <Press key={k.id} role="link" label={`${k.label}: ${k.value}`} onPress={() => go(k.href as Tab)}
            style={[{ flexGrow: 1, flexBasis: "45%", borderRadius: 20, borderCurve: "continuous", padding: 16, gap: 2 },
              hero ? heroFill(c) : { backgroundColor: c.cell, borderWidth: 1, borderColor: c.separator, ...lift(c) }]}>
            <Text style={{ fontFamily: font.black, fontSize: width < 360 ? 25 : 30, lineHeight: 36, color: hero ? c.onHero : c.label, writingDirection: "ltr", textAlign: "right" }}>{k.value}</Text>
            <Text style={{ fontFamily: font.bold, fontSize: 15, color: hero ? c.onHero : c.label }}>{k.label}</Text>
            <Text style={[type.footnote as any, { color: hero ? c.heroSub : c.secondaryLabel }]}>{k.sub}</Text>
          </Press>
        );
      })}
    </View>
  );
}

// how many students stand on each stage of the path: where people stop
function Funnel() {
  const c = useColors();
  const max = Math.max(...stageCounts);
  return (
    <View style={{ paddingHorizontal: 20, gap: 10 }}>
      <Text style={[type.section as any, { color: c.label, paddingHorizontal: 4 }]}>איפה התלמידים במסלול</Text>
      <View style={{ backgroundColor: c.cell, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 16, gap: 12, ...lift(c) }}>
        {stages.map((s, i) => (
          <View key={s.id} style={{ gap: 5 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={[type.subhead as any, { color: c.label }]}>{i + 1}. {s.title}</Text>
              <Text style={{ fontFamily: font.bold, fontSize: 15, color: c.label }}>{stageCounts[i] ?? 0}</Text>
            </View>
            <Bar value={(stageCounts[i] ?? 0) / max} color={c.tint} />
          </View>
        ))}
      </View>
      <Text style={[type.footnote as any, { color: c.secondaryLabel, paddingHorizontal: 4 }]}>הכי הרבה תלמידים בשלב 3. שווה לבדוק מה עוצר שם.</Text>
    </View>
  );
}

function Overview({ go }: { go: (t: Tab) => void }) {
  const c = useColors();
  return (
    <>
      <Kpis go={go} />
      <Section header="דורש טיפול עכשיו">
        {requests.slice(0, 3).map(r => (
          <Row key={r.id} hand title={`${r.who} · ${r.kind}`} subtitle={r.text} value={r.when} onPress={() => go("requests")}
            accessory={r.urgent ? <Chip text="דחוף" color={c.blushInk} bg={c.blush} /> : undefined} />
        ))}
      </Section>
      <Funnel />
      <Section header="היום באפליקציה">
        <Row title="נכנסו היום" value="18" />
        <Row title="שיעורים שנצפו" value="42" />
        <Row title="משימות שבוצעו" value="96" />
        <Row title="שאלות לעוזר (מהחומרים שלך)" value="27" />
      </Section>
    </>
  );
}

function Students() {
  const c = useColors();
  const [filter, setFilter] = useState<"all" | StudentRow["state"]>("all");
  const list = filter === "all" ? teamStudents : teamStudents.filter(s => s.state === filter);
  const filters: { key: typeof filter; label: string }[] = [
    { key: "all", label: "הכול" }, { key: "active", label: "פעילים" }, { key: "stuck", label: "נתקעו" }, { key: "new", label: "חדשים" }, { key: "away", label: "לא נכנסו" },
  ];
  return (
    <>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginHorizontal: 20 }}>
        {filters.map(f => {
          const on = f.key === filter;
          return (
            <Pressable key={f.key} onPress={() => setFilter(f.key)} accessibilityRole="button" accessibilityState={{ selected: on }}
              style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 14, backgroundColor: on ? c.tint : c.cell, borderWidth: 1, borderColor: on ? c.tint : c.separator }}>
              <Text style={{ fontFamily: font.bold, fontSize: 14, color: on ? c.onTint : c.label }}>{f.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        {list.map(s => (
          <View key={s.id} style={{ backgroundColor: c.cell, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 14, gap: 8, ...lift(c) }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: c.blush, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontFamily: font.black, fontSize: 16, color: c.blushInk }}>{s.name[0]}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[type.headline as any, { color: c.label }]}>{s.name}</Text>
                <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>חבילת {planName(s.plan)} · נכנס {s.lastActive}{s.streak ? ` · ${streakText(s.streak)}` : ""}</Text>
              </View>
              {stateChip(c, s.state)}
            </View>
            <View style={{ gap: 4 }}>
              <Text style={[type.footnote as any, { color: c.label }]}>שלב {s.stage}: {stages[s.stage - 1]?.title} · {Math.round(s.stageProgress * 100)}%</Text>
              <Bar value={(s.stage - 1 + s.stageProgress) / stages.length} color={c.tint} />
            </View>
            <Text style={[type.footnote as any, { color: c.tertiaryLabel }]}>{clientsText(s.clients)} · {callsText(s.calls)}</Text>
          </View>
        ))}
      </View>
      <Text style={[type.footnote as any, { color: c.secondaryLabel, marginHorizontal: 24, marginTop: -14 }]}>
        לקוחות מוצגים כמספרים בלבד. שמות, טלפונים ותיקי הלקוחות של התלמידים לא מגיעים לצוות.
      </Text>
    </>
  );
}

function Requests() {
  const c = useColors();
  const [open, setOpen] = useState<string>();
  const [done, setDone] = useState<string>();
  const [handled, setHandled] = useState<string[]>([]);
  const list = requests.filter(r => !handled.includes(r.id));
  const current = requests.find(r => r.id === open);
  const finish = (id: string, msg: string) => { setHandled([...handled, id]); setOpen(undefined); setDone(msg); };
  return (
    <>
      <Section header={`מחכים לתשובה · ${list.length}`} footer="שאלה למנטור נשלחת לתלמיד עם התראה באפליקציה, כמו בוואטסאפ.">
        {list.map(r => (
          <Row key={r.id} hand title={`${r.who} · ${r.kind}`} subtitle={r.text} value={r.when} onPress={() => { setOpen(r.id); setDone(undefined); }}
            accessory={r.urgent ? <Chip text="דחוף" color={c.blushInk} bg={c.blush} /> : undefined} />
        ))}
      </Section>
      {current ? (
        <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 18, padding: 16, gap: 10, borderWidth: 1, borderColor: c.separator, ...lift(c) }}>
          <Text style={[type.headline as any, { color: c.label }]}>
            {current.kind === "ניתוח שיחה" ? "הניתוח (התבנית של 8 החלקים כבר בפנים)" : current.kind === "שאלה למנטור" ? `תשובה ל${current.who}` : `לחזור ל${current.who}`}
          </Text>
          {current.kind === "שאלה למנטור" ? <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{current.text}</Text> : null}
          {current.kind !== "עזרה בחיבור הקלטה" ? (
            <TextInput multiline defaultValue={current.kind === "ניתוח שיחה" ? template : ""} placeholder="כותבים כאן…" accessibilityLabel="תשובה"
              placeholderTextColor={c.tertiaryLabel}
              style={[type.callout as any, { color: c.label, minHeight: current.kind === "ניתוח שיחה" ? 200 : 110, textAlign: "right", borderWidth: 1, borderColor: c.separator, borderRadius: 14, padding: 10, textAlignVertical: "top" }]} />
          ) : null}
          <Button title={current.kind === "עזרה בחיבור הקלטה" ? "סימון: חזרנו אליו" : "שליחה לתלמיד"} onPress={() => finish(current.id, "נשלח. התלמיד קיבל התראה")} />
        </View>
      ) : null}
      <Done text={done} />
    </>
  );
}

function Payments() {
  const c = useColors();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState<string>();
  const total = payments.filter(p => p.state === "שולם").reduce((a, p) => a + p.amount, 0);
  return (
    <>
      <Section header="תשלומים אחרונים (מורנינג)" footer={`השבוע נכנסו ₪${total.toLocaleString("he-IL")}. תשלום שנכשל שולח לתלמיד תזכורת לבד, והגישה נשארת פתוחה 7 ימים.`}>
        {payments.map(p => (
          <Row key={p.id} hand title={`${p.who} · ${planName(p.plan)}`} subtitle={`${p.date} · ${p.state}`}
            value={`₪${p.amount.toLocaleString("he-IL")}`} valueColor={p.state === "שולם" ? c.label : c.red} />
        ))}
      </Section>
      <Section header="גישה לאפליקציה" footer="מי שמשלם בעמוד התשלום מקבל גישה לבד לפי המייל. ביטול או החזר סוגרים את הגישה.">
        <Row title="מיילים עם גישה" value="38" />
        <Row title="ממתינים לכניסה ראשונה" value="2" />
        <Row title="גישה נסגרה החודש" value="1" />
      </Section>
      <View style={{ marginHorizontal: 20, gap: 10 }}>
        <Text style={[type.headline as any, { color: c.label }]}>להוסיף מייל ידנית</Text>
        <TextInput value={email} onChangeText={setEmail} placeholder="name@example.com" placeholderTextColor={c.tertiaryLabel} keyboardType="email-address" autoCapitalize="none"
          accessibilityLabel="מייל להוספה" style={[type.body as any, { color: c.label, backgroundColor: c.cell, borderWidth: 1, borderColor: c.separator, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11, textAlign: "left" }]} />
        <Button title="לתת גישה" onPress={() => { setDone(email.includes("@") ? "הגישה נפתחה. נשלח מייל עם קוד כניסה" : "צריך מייל תקין"); if (email.includes("@")) setEmail(""); }} />
        <Done text={done} />
      </View>
    </>
  );
}

function More() {
  const [done, setDone] = useState<string>();
  return (
    <>
      <Section header="הצוות" footer="כל אחד בצוות רואה רק את מה שהתפקיד שלו צריך.">
        {team.map(t => <Row key={t.id} hand title={t.name} subtitle={t.sees} value={t.role} />)}
        <Row title="להוסיף איש צוות" sf="person.badge.plus" md="person_add" onPress={() => setDone("ההזמנה תישלח במייל")} />
      </Section>
      <Section header="תוכן">
        <Row title="החומרים של העוזר" subtitle="קורסים, מדריכים והשיטה שלך" sf="books.vertical" md="library_books" onPress={() => {}} />
        <Row title="השיעורים והמסלול" sf="play.rectangle" md="smart_display" onPress={() => {}} />
        <Row title="נוסח החוזה" sf="doc.text" md="description" onPress={() => {}} />
      </Section>
      <Section header="נובמבר במספרים (בלי שמות)">
        <Row title="לקוחות חדשים אצל התלמידים" value="9" />
        <Row title="לקוחות שנשמרו" value="21" />
        <Row title="שיחות שנותחו" value="17" />
      </Section>
      <Section header="גיבוי">
        <Row title="גיבוי אחרון" value="היום 03:12" />
        <Row title="גיבוי עכשיו" sf="arrow.clockwise" md="backup" onPress={() => setDone("הגיבוי נשמר בדרייב שלך")} />
        <Row title="שחזור פריטים שנעלמו" subtitle="לכל תלמיד, מגרסאות קודמות" sf="clock.arrow.circlepath" md="history" onPress={() => {}} />
      </Section>
      <Done text={done} />
    </>
  );
}

export function Admin() {
  const [tab, setTab] = useState<Tab>("overview");
  useEffect(() => { setViewAs("team"); }, []);
  return (
    <Screen back title="ניהול המערכת" subtitle="רק צוות הניהול רואה את המסך הזה">
      <ViewSwitch />
      <Segmented value={tab} onChange={setTab} options={[
        { key: "overview", label: "סקירה" }, { key: "students", label: "תלמידים" }, { key: "requests", label: "בקשות" },
        { key: "payments", label: "תשלומים" }, { key: "more", label: "עוד" },
      ]} />
      {tab === "overview" ? <Overview go={setTab} /> : tab === "students" ? <Students /> : tab === "requests" ? <Requests /> : tab === "payments" ? <Payments /> : <More />}
    </Screen>
  );
}

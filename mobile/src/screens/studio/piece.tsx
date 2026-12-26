// One piece from the studio, and everything you can do with it:
// - "תוכן": the hook, the script lines (or slides) and the caption, all editable by hand.
// - "צ'אט": ask for a change in plain words ("shorter", "stronger hook") and see the new version.
// - "סגנון": rewrite it in a style profile (mine, or a client's), see what changed and why, and tune it.
// - "צילום": filming tips and a teleprompter, for reels and stories.
// Reels also open the video editor (the talk cut into finished videos).
// Then send it to the content board (with a date in the gantt), or copy the caption.
import { useState } from "react";
import { View } from "react-native";
import { Text, TextInput } from "@/components/text";
import { useRouter } from "expo-router";
import { Screen } from "@/components/screen";
import { Segmented } from "@/components/segmented";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons, Done, Note } from "@/components/form";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { pieces, quickAsks, styleRewrite, styles } from "@/data/studio";
import { Bubble, Chip, Chips, Match, ScaleRow } from "./parts";

type Tab = "text" | "chat" | "style" | "film";

export function findPiece(id: string) {
  return pieces.find(p => p.id === id) ?? pieces[0];
}

function Lines({ lines, kind, onEdited }: { lines: string[]; kind: string; onEdited: () => void }) {
  const c = useColors();
  const slides = kind === "קרוסלה" || kind === "סטורי";
  return (
    <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 14, borderCurve: "continuous", overflow: "hidden" }}>
      {lines.map((l, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: c.separator }}>
          <Text style={{ fontFamily: font.numMedium, fontSize: 14, lineHeight: 23, color: c.tertiaryLabel, width: 44 }}>{slides ? `שקף ${i + 1}` : `0:${String(i * 6).padStart(2, "0")}`}</Text>
          <TextInput defaultValue={l} multiline onEndEditing={onEdited} accessibilityLabel={slides ? `שקף ${i + 1}` : `שורה ${i + 1}`}
            style={[type.body as any, { flex: 1, color: c.label, textAlign: "right", writingDirection: "rtl", padding: 0 }]} />
        </View>
      ))}
    </View>
  );
}

export function PieceScreen({ id }: { id: string }) {
  const c = useColors();
  const router = useRouter();
  const p = findPiece(id);
  const [tab, setTab] = useState<Tab>("text");
  const [hook, setHook] = useState(p.hook);
  const [done, setDone] = useState<string>();
  const [chat, setChat] = useState<{ mine: boolean; text: string }[]>([]);
  const [profile, setProfile] = useState(styles[0].id);
  const [scales, setScales] = useState(styles[0].scales);
  const [applied, setApplied] = useState(true);
  const filmable = p.kind === "ריל" || p.kind === "סטורי";
  const plain = p.plain ?? styleRewrite.before;
  const changes = p.changes ?? styleRewrite.changes;
  const prof = styles.find(s => s.id === profile)!;

  const ask = (q: string) => {
    const answers: Record<string, string> = {
      "קצר יותר": "קיצרתי ל-4 שורות, בערך 18 שניות. ההוק נשאר כמו שהוא.",
      "הוק חזק יותר": "הוק חדש: \"300 עוקבים, אפס כניסות לחנות. ואז הוא עלה על האופניים.\"",
      "יותר בסגנון שלי": "החלפתי \"תוכן איכותי\" ב\"מה שהוא אוהב\", והוספתי \"בלי לחץ\" בסוף, כמו שמופיע אצלך בדרך כלל.",
      "פחות רשמי": "הורדתי את המשפט על \"אסטרטגיה\" ודיברתי בגובה העיניים.",
      "להוסיף שאלה בסוף": "הוספתי בסוף: \"ואתם, מה מפחיד אתכם בלהצטלם?\"",
      "גרסה לטיקטוק": "גרסה של 15 שניות עם הוק בשנייה הראשונה וכתוביות גדולות יותר.",
    };
    if (q === "הוק חזק יותר") setHook("300 עוקבים, אפס כניסות לחנות. ואז הוא עלה על האופניים.");
    setChat(m => [...m, { mine: true, text: q }, { mine: false, text: answers[q] ?? "עשיתי את השינוי. אם זה לא זה, אפשר לבקש אחרת או לחזור לגרסה הקודמת." }]);
  };

  return (
    <Screen back example title={p.title} subtitle={`${p.kind} · מהשיחה על יואב`}>
      <View style={{ paddingHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Match value={applied ? prof.match : 54} />
        <Text style={[type.footnote as any, { color: c.secondaryLabel, flex: 1 }]}>בסגנון של "{prof.name}"</Text>
      </View>

      {p.kind === "ריל" ? (
        <Section>
          <Row title="הסרטון הערוך" subtitle="3 גרסאות מהשיחה, עם כתוביות בסגנון שלך" sf="film" md="movie" href={`/studio/video/${p.id}`} />
        </Section>
      ) : null}

      <Segmented<Tab> value={tab} onChange={setTab}
        options={[{ key: "text", label: "תוכן" }, { key: "chat", label: "צ'אט" }, { key: "style", label: "סגנון" }, ...(filmable ? [{ key: "film" as Tab, label: "צילום" }] : [])]} />

      {tab === "text" && (
        <>
          <View style={{ marginHorizontal: 20, backgroundColor: c.soft, borderRadius: 14, borderCurve: "continuous", padding: 18, gap: 6 }}>
            <Text style={[type.footnote as any, { color: c.secondaryLabel, fontFamily: font.bold }]}>הוק · 3 השניות הראשונות</Text>
            <TextInput value={hook} onChangeText={setHook} multiline accessibilityLabel="הוק" onEndEditing={() => setDone("למדנו מהתיקון: נשמר בסגנון שלך")}
              style={{ fontFamily: font.bold, fontSize: 21, lineHeight: 29, color: c.onSoft, textAlign: "right", writingDirection: "rtl", padding: 0 }} />
          </View>
          <Lines lines={p.lines} kind={p.kind} onEdited={() => setDone("למדנו מהתיקון: נשמר בסגנון שלך")} />
          {p.caption ? (
            <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 14, padding: 16, gap: 6 }}>
              <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>כיתוב לפוסט</Text>
              <TextInput defaultValue={p.caption} multiline accessibilityLabel="כיתוב" style={[type.body as any, { color: c.label, textAlign: "right", writingDirection: "rtl", padding: 0 }]} />
            </View>
          ) : null}
          <Done text={done} />
          <Note>כל תיקון שעושים ביד נשמר ב"הסגנון שלי", כדי שבפעם הבאה הסטודיו יכתוב ככה מההתחלה.</Note>
        </>
      )}

      {tab === "chat" && (
        <>
          <View style={{ paddingHorizontal: 16, gap: 10 }}>
            <Bubble text="מה לשנות? אפשר לבקש במילים פשוטות, או לבחור למטה." />
            {chat.map((m, i) => <Bubble key={i} mine={m.mine} text={m.text} />)}
          </View>
          <Chips>{quickAsks.map(q => <Chip key={q} label={q} onPress={() => ask(q)} />)}</Chips>
          {chat.length ? <Text style={[type.footnote as any, { color: c.secondaryLabel, paddingHorizontal: 20 }]}>ההוק עכשיו: "{hook}"</Text> : null}
        </>
      )}

      {tab === "style" && (
        <>
          <View style={{ gap: 8 }}>
            <Text style={[type.headline as any, { color: c.label, fontFamily: font.display, fontSize: 21, paddingHorizontal: 20 }]}>בסגנון של מי?</Text>
            <Chips>
              {styles.map(s => <Chip key={s.id} label={s.name} on={s.id === profile} onPress={() => { setProfile(s.id); setScales(s.scales); setApplied(true); }} />)}
              <Chip label="+ לקוח חדש" onPress={() => router.push("/style")} />
            </Chips>
          </View>

          <View style={{ marginHorizontal: 20, gap: 10 }}>
            <View style={{ backgroundColor: c.cell, borderRadius: 14, padding: 16, gap: 6, opacity: applied ? 0.6 : 1 }}>
              <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>לפני (כמו שכלי כללי היה כותב)</Text>
              <Text style={[type.body as any, { color: c.label, writingDirection: "rtl", textDecorationLine: applied ? "line-through" : "none" }]}>{plain}</Text>
            </View>
            <View style={{ backgroundColor: c.soft, borderRadius: 14, padding: 16, gap: 6 }}>
              <Text style={[type.footnote as any, { color: c.secondaryLabel, fontFamily: font.bold }]}>אחרי, בסגנון של "{prof.name}"</Text>
              <Text style={[type.body as any, { color: c.onSoft, writingDirection: "rtl", fontFamily: font.medium }]}>{profile === "me" ? hook : "אחי, 300 עוקבים ואף אחד לא נכנס לחנות. אז יצאנו לרכוב 🚲"}</Text>
            </View>
          </View>

          <Section header="מה שונה, ולמה">
            {changes.map(ch => <Row key={ch.what} title={ch.what} subtitle={ch.why} sf="arrow.left.arrow.right" md="swap_horiz" />)}
          </Section>

          <Section header="לכוונן רק לתוכן הזה" footer="השינוי כאן לא משנה את הסגנון השמור. [רוצה|רוצים] לשנות תמיד? ב'הסגנון שלי'.">
            {scales.slice(0, 3).map(s => <ScaleRow key={s.id} from={s.from} to={s.to} value={s.value} onChange={v => setScales(list => list.map(x => (x.id === s.id ? { ...x, value: v } : x)))} />)}
          </Section>
          <Buttons>
            <Button flex title="לכתוב מחדש לפי זה" onPress={() => { setApplied(true); setDone("נכתב מחדש לפי הכיוונון"); }} />
            <Button outline title="לפני/אחרי" onPress={() => setApplied(a => !a)} />
          </Buttons>
          <Done text={done} />
        </>
      )}

      {tab === "film" && filmable && (
        <>
          <Section header="איך מצלמים את זה">
            {(p.shotTips ?? []).map((t, i) => <Row key={t} title={t} sf={i === 0 ? "camera" : "circle"} md={i === 0 ? "photo_camera" : "radio_button_unchecked"} />)}
          </Section>
          <Section header="כתוביות בסרטון" footer="לפי הסגנון השמור. אפשר להעלות גופן משלך בהגדרות הסגנון.">
            <Row title="גופן" value={prof.look.font} />
            <Row title="כתוביות" subtitle={prof.look.captions} />
            <Row title="קצב" value={prof.look.pace} />
          </Section>
          <Buttons>
            <Button flex title="מצב צילום עם טלפרומפטר" sf="video" md="videocam" onPress={() => router.push(`/studio/film/${p.id}`)} />
          </Buttons>
        </>
      )}

      <View style={{ height: 1, backgroundColor: c.separator, marginHorizontal: 20 }} />
      <Buttons>
        <Button flex title="ללוח התוכן" sf="calendar.badge.plus" md="event" onPress={() => setDone("נוסף ל\"תסריט מאושר\" ולגאנט ביום חמישי 10.12")} />
        <Button outline title="העתקה" sf="doc.on.doc" md="content_copy" onPress={() => setDone("הכיתוב הועתק")} />
      </Buttons>
      <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: 20, alignItems: "center" }}>
        <Icon sf="person.crop.circle.badge.checkmark" md="how_to_reg" size={16} color={c.secondaryLabel} />
        <Text style={[type.footnote as any, { color: c.secondaryLabel, flex: 1 }]}>תוכן ללקוח? אחרי שנכנס ללוח שלו, [שלחי|שלח|שולחים] לו קישור לאישור.</Text>
      </View>
    </Screen>
  );
}

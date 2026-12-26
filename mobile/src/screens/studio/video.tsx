// The video editor: the studio cuts the talk (with face) into finished reels, and everything stays editable.
// - Versions: a full, a short and a "viral" cut of the same story, side by side.
// - "תמלול": edit the video by editing the text. Tap a word to cut it; filler words ("אממ", "כאילו") are cut already.
// - "כתוביות": captions in the style profile (font, color, position, word by word).
// - "B-roll": a background clip for each sentence, from the gallery first, then free stock, or "film this".
// - "קצב": speed, cutting silences and gentle zoom-ins.
// One tap ("עריכה אוטומטית") redoes the whole edit; then save to the gallery or send to the content board.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { Screen } from "@/components/screen";
import { Segmented } from "@/components/segmented";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons, Done, Note } from "@/components/form";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { broll, styles, transcript, videoVersions } from "@/data/studio";
import { Chip, Chips, Match } from "./parts";
import { findPiece } from "./piece";

type Tab = "words" | "captions" | "broll" | "pace";

// A 9:16 frame standing in for the player: the speaker, and the caption drawn in the chosen style.
function Preview({ caption, styleId, playing, onPlay, position }: { caption: string; styleId: string; playing: boolean; onPlay: () => void; position: "bottom" | "middle" | "top" }) {
  const yellow = styleId === "yoav";
  const place = yellow || position === "top" ? { top: 48 } : position === "middle" ? { top: "45%" as const } : { bottom: 70 };
  return (
    <View style={{ alignSelf: "center", width: 220, aspectRatio: 9 / 16, borderRadius: 14, borderCurve: "continuous", overflow: "hidden", backgroundColor: "#2f2721" }}>
      <View style={{ position: "absolute", bottom: 0, alignSelf: "center", width: 150, height: 210, borderTopLeftRadius: 75, borderTopRightRadius: 75, backgroundColor: "#6b5444" }} />
      <View style={{ position: "absolute", bottom: 175, alignSelf: "center", width: 86, height: 86, borderRadius: 43, backgroundColor: "#a5694f" }} />
      <View style={{ position: "absolute", left: 12, right: 12, alignItems: "center", ...place }}>
        <Text style={{ fontFamily: yellow ? font.black : font.bold, fontSize: 20, lineHeight: 26, textAlign: "center", color: yellow ? "#f2c230" : "#ffffff", textShadowColor: "#000", textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 } }}>{caption}</Text>
      </View>
      <Press onPress={onPlay} label={playing ? "עצירה" : "ניגון"} style={{ position: "absolute", top: 12, left: 12 }}>
        <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(0,0,0,0.45)", alignItems: "center", justifyContent: "center" }}>
          <Icon sf={playing ? "pause.fill" : "play.fill"} md={playing ? "pause" : "play_arrow"} size={16} color="#fff" />
        </View>
      </Press>
    </View>
  );
}

export function VideoEditor({ id }: { id: string }) {
  const c = useColors();
  const p = findPiece(id);
  const [version, setVersion] = useState(videoVersions[0].id);
  const [tab, setTab] = useState<Tab>("words");
  const [cut, setCut] = useState<Set<number>>(() => new Set(transcript.map((w, i) => (w.filler ? i : -1)).filter(i => i >= 0)));
  const [styleId, setStyleId] = useState(styles[0].id);
  const [position, setPosition] = useState<"bottom" | "middle" | "top">("bottom");
  const [wordByWord, setWordByWord] = useState(true);
  const [speed, setSpeed] = useState("1.1x");
  const [silences, setSilences] = useState(true);
  const [zooms, setZooms] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [done, setDone] = useState<string>();
  const v = videoVersions.find(x => x.id === version)!;
  const prof = styles.find(s => s.id === styleId)!;
  const toggle = (i: number) => setCut(s => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n; });
  const caption = wordByWord ? "'אני לא איש של מצלמה'" : "הוא אמר לי 'אני לא איש של מצלמה'. חודש אחרי, 19 אלף צפיות.";

  return (
    <Screen back example title="עריכת הסרטון" subtitle={`${p.title} · ${v.length} דקות`}>
      <Preview caption={caption} styleId={styleId} playing={playing} onPlay={() => setPlaying(x => !x)} position={position} />
      <View style={{ alignItems: "center" }}><Match value={prof.match} small /></View>

      <View style={{ gap: 8 }}>
        <Text style={[type.headline as any, { color: c.label, fontFamily: font.display, fontSize: 21, paddingHorizontal: 20 }]}>3 גרסאות מאותה שיחה</Text>
        <Segmented value={version} onChange={setVersion} options={videoVersions.map(x => ({ key: x.id, label: `${x.label} · ${x.length}` }))} />
        <Text style={[type.footnote as any, { color: c.secondaryLabel, paddingHorizontal: 20 }]}>{v.note}</Text>
      </View>

      <Buttons>
        <Button flex title="עריכה אוטומטית בלחיצה" sf="scissors" md="content_cut" onPress={() => setDone("נערך מחדש: הוסרו שתיקות ומילות מילוי, כתוביות ו-B-roll עודכנו")} />
      </Buttons>
      <Done text={done} />

      <Segmented<Tab> value={tab} onChange={setTab} options={[{ key: "words", label: "תמלול" }, { key: "captions", label: "כתוביות" }, { key: "broll", label: "B-roll" }, { key: "pace", label: "קצב" }]} />

      {tab === "words" && (
        <>
          <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 14, padding: 16, flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {transcript.map((w, i) => {
              const off = cut.has(i);
              return (
                <Press key={i} onPress={() => toggle(i)} label={off ? `[תחזירי|תחזיר|להחזיר] "${w.w}"` : `[תחתכי|תחתוך|לחתוך] "${w.w}"`}>
                  <Text style={{ fontFamily: w.filler ? font.medium : font.regular, fontSize: 18, lineHeight: 28, color: off ? c.tertiaryLabel : c.label, textDecorationLine: off ? "line-through" : "none", backgroundColor: off ? c.fill : "transparent", borderRadius: 14, paddingHorizontal: 2 }}>{w.w}</Text>
                </Press>
              );
            })}
          </View>
          <Text style={[type.footnote as any, { color: c.secondaryLabel, paddingHorizontal: 20 }]}>נחתכו {cut.size} מילים. [לחצי|לחץ|לוחצים] על מילה כדי לחתוך אותה מהסרטון, ושוב כדי להחזיר.</Text>
        </>
      )}

      {tab === "captions" && (
        <>
          <View style={{ gap: 8 }}>
            <Text style={[type.footnote as any, { color: c.secondaryLabel, paddingHorizontal: 20 }]}>בסגנון של</Text>
            <Chips>{styles.map(s => <Chip key={s.id} label={s.name} on={s.id === styleId} onPress={() => setStyleId(s.id)} />)}</Chips>
          </View>
          <Section header="איך הכתוביות נראות" footer="נלקח מ'הסגנון שלי'. שינוי כאן הוא רק לסרטון הזה.">
            <Row title="גופן" value={prof.look.font} />
            <Row title="צבע ומסגרת" subtitle={prof.look.captions} />
            <Row title="מילה אחרי מילה" value={wordByWord ? "כן" : "משפט שלם"} onPress={() => setWordByWord(x => !x)} />
          </Section>
          <View style={{ gap: 8 }}>
            <Text style={[type.footnote as any, { color: c.secondaryLabel, paddingHorizontal: 20 }]}>מיקום</Text>
            <Chips>{([["top", "למעלה"], ["middle", "באמצע"], ["bottom", "למטה"]] as const).map(([k, l]) => <Chip key={k} label={l} on={position === k} onPress={() => setPosition(k)} />)}</Chips>
          </View>
        </>
      )}

      {tab === "broll" && (
        <Section header="סרטון רקע לכל משפט" footer="קודם מהגלריה שלך, אחר כך ממאגר חינמי. 'צריך לצלם' נכנס לרשימת הצילומים של מחר.">
          {broll.map(b => (
            <Row key={b.at} title={b.clip} subtitle={`${b.at} · "${b.line}"`} value={b.from} valueColor={b.from === "צריך לצלם" ? c.orange : undefined}
              accessory={<View style={{ width: 30, height: 40, borderRadius: 6, backgroundColor: b.tone }} />} onPress={() => setDone(`אפשר להחליף את "${b.clip}" בקליפ אחר`)} />
          ))}
        </Section>
      )}

      {tab === "pace" && (
        <>
          <View style={{ gap: 8 }}>
            <Text style={[type.footnote as any, { color: c.secondaryLabel, paddingHorizontal: 20 }]}>מהירות</Text>
            <Chips>{["1x", "1.1x", "1.25x", "1.5x"].map(s => <Chip key={s} label={s} on={speed === s} onPress={() => setSpeed(s)} />)}</Chips>
          </View>
          <Section footer={`הקצב בסגנון שלך: ${prof.look.pace}.`}>
            <Row title="לחתוך שתיקות" value={silences ? "פועל" : "כבוי"} onPress={() => setSilences(x => !x)} />
            <Row title="זום עדין במשפטים חשובים" value={zooms ? "פועל" : "כבוי"} onPress={() => setZooms(x => !x)} />
            <Row title="מוזיקת רקע" value="רגועה, נמוכה" onPress={() => setDone("באפליקציה: [בחרי|בחר|בוחרים] מתוך ספריית מוזיקה חופשית")} />
          </Section>
        </>
      )}

      <View style={{ height: 1, backgroundColor: c.separator, marginHorizontal: 20 }} />
      <Buttons>
        <Button flex title="לשמור לגלריה" sf="square.and.arrow.down" md="download" onPress={() => setDone("נשמר בגלריה. [העלי|העלה|מעלים] מאינסטגרם או מטיקטוק כשמחליטים")} />
        <Button outline title="ללוח התוכן" sf="calendar.badge.plus" md="event" onPress={() => setDone("נוסף ל\"ערוך\" בלוח התוכן, עם קישור לסרטון")} />
      </Buttons>
      <Note>הסרטון לא עולה לשום מקום בלי שמחליטים. העריכה נעשית בשרת, אז אפשר לסגור את האפליקציה ולקבל התראה כשמוכן.</Note>
    </Screen>
  );
}

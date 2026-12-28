// "ללמוד": every lesson in the order of the ten stages, and the guides. On top, the one lesson to go on with. A stage opens to
// its core lessons ("במסלול"); the others are folded under them, for going deeper. Search looks through everything.
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Progress } from "@/components/progress";
import { Press } from "@/components/press";
import { Icon } from "@/components/icon";
import { Segmented } from "@/components/segmented";
import { ItemRow } from "@/components/item-row";
import { Empty } from "@/components/empty";
import { useColors, heroFill, lift } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { useUser } from "@/data/user";
import { lessonsText, minutesText, outOf } from "@/data/format";
import { audioLessons, findLesson, fmt, isRead } from "@/data/lessons";
import { useItems } from "@/data/library";
import { useJourney, useLessonsDone } from "@/data/mine";
import { isLesson, stageLessons, stageOf, training, type TrainingStage } from "@/data/training";
import { useLook } from "@/theme/look";
import { stageCovers } from "@/data/stage-covers";
import { player, position, total, usePlayer } from "./lesson/player";

// the lesson in progress, with the place it stopped; before anything started, the next lesson of the path
function ContinueCard() {
  const c = useColors();
  const router = useRouter();
  const s = usePlayer();
  const { sample } = useUser();
  const { stages, current } = useJourney();
  const started = s.touched || sample;
  const nextStep = stages.slice(current).flatMap(x => x.steps).find(x => x.lessonId && !x.done);
  const nextId = nextStep?.lessonId;
  const l = findLesson(started ? s.lessonId : nextId ?? s.lessonId);
  const at = started ? position(l, "video", s) : 0;
  const stage = stageOf(l.id);
  const forms = [
    isRead(l) ? { key: "video" as const, label: "קריאה", sf: "book", md: "menu_book" } : { key: "video" as const, label: "סרטון", sf: "play.rectangle", md: "smart_display" },
    { key: "audio" as const, label: "שמע", sf: "headphones", md: "headphones" },
    { key: "quiz" as const, label: "חידון", sf: "checklist", md: "quiz" },
  ].filter(f => f.key !== "audio" || !(l.visualOnly || isRead(l)));
  return (
    <View style={{ ...heroFill(c), marginHorizontal: 20, borderRadius: 20, borderCurve: "continuous", padding: 20, gap: 16 }}>
      <Text style={[type.footnote as any, { color: c.heroSub, fontFamily: font.bold }]}>{started ? "ממשיכים מכאן" : "השיעור הבא שלך"}</Text>
      <View style={{ gap: 4 }}>
        <Text style={{ fontFamily: font.display, fontSize: 26, lineHeight: 32, color: c.onHero, writingDirection: "rtl" }}>{l.title}</Text>
        <Text style={[type.subhead as any, { color: c.heroSub }]}>{stage ? `שלב ${stage.number}, ${stage.title}` : l.course}{at ? ` · עצרת ב-${fmt(at)}` : ` · ${minutesText(Math.max(1, Math.round(total(l, "video") / 60)))}`}</Text>
        {!started && nextStep?.first ? <Text style={[type.subhead as any, { color: c.onHero, writingDirection: "rtl" }]}>{nextStep.first}</Text> : null}
      </View>
      {at ? <Progress value={at / total(l, "video")} color={c.heroAccent} track={c.heroSub} /> : null}
      <View style={{ flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.heroSub }}>
        {forms.map((f, i) => (
          <Press key={f.key} style={{ flex: 1 }} label={f.label} onPress={() => { player.setForm(f.key); router.push(`/lesson/${l.id}`); }}>
            <View style={{ alignItems: "center", gap: 4, paddingTop: 14, borderStartWidth: i ? StyleSheet.hairlineWidth : 0, borderStartColor: c.heroSub }}>
              <Icon sf={f.sf} md={f.md} size={22} color={c.onHero} />
              <Text style={{ fontFamily: font.medium, fontSize: 15, color: c.onHero }}>{f.label}</Text>
            </View>
          </Press>
        ))}
      </View>
    </View>
  );
}

function LessonRow({ id, core, done, first }: { id: string; core?: boolean; done: boolean; first?: boolean }) {
  const c = useColors();
  const router = useRouter();
  const l = findLesson(id);
  const minutes = Math.max(1, Math.round(total(l, "video") / 60));
  return (
    <Press role="link" label={`שיעור: ${l.title}`} onPress={() => router.push(`/lesson/${id}`)}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60, paddingVertical: 10, borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.separator }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[type.body as any, { color: c.label, writingDirection: "rtl" }]}>{l.title}</Text>
          <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{core ? "במסלול · " : ""}{minutesText(minutes)}</Text>
        </View>
        {done ? <Icon sf="checkmark.circle.fill" md="check_circle" size={22} color={c.accent} /> : <Icon sf="chevron.forward" md="chevron_left" size={16} color={c.tertiaryLabel} weight="semibold" />}
      </View>
    </Press>
  );
}

function StageCard({ stage, number, here, done }: { stage: TrainingStage; number: number; here: boolean; done: string[] }) {
  const c = useColors();
  const [open, setOpen] = useState(here);
  const [more, setMore] = useState(false);
  const ids = stage.core.filter(isLesson);
  const night = useLook() === "night";
  const extra = stage.more;
  const finished = ids.filter(id => done.includes(id)).length;
  return (
    <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 20, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, ...lift(c) }}>
      <Press onPress={() => setOpen(!open)} label={`שלב ${number}: ${stage.title}, ${open ? "לסגור" : "לפתוח"}`}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 14 }}>
          {night ? (
            // the covers are drawn in cream, so on black the number itself is the picture
            <View style={{ width: 60, height: 75, borderRadius: 14, borderCurve: "continuous", backgroundColor: here ? c.accent : c.fill, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontFamily: font.display, fontSize: 32, lineHeight: 38, color: here ? c.onAccent : c.label }}>{number}</Text>
            </View>
          ) : <Image source={stageCovers[stage.id]} style={{ width: 60, height: 75, borderRadius: 12 }} contentFit="cover" />}
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{`שלב ${number}`}{here ? " · כאן עכשיו" : ""}</Text>
            <Text style={[type.title3 as any, { color: c.label, writingDirection: "rtl" }]}>{stage.title}</Text>
            <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{finished ? `${outOf(finished, ids.length)} שיעורי ליבה` : lessonsText(ids.length)}</Text>
          </View>
          <Icon sf={open ? "chevron.up" : "chevron.down"} md={open ? "expand_less" : "expand_more"} size={22} color={c.secondaryLabel} />
        </View>
      </Press>
      {open ? (
        <Animated.View entering={FadeIn.duration(220)} style={{ paddingHorizontal: 16, paddingBottom: 6 }}>
          {ids.map((id, i) => <LessonRow key={id} id={id} core done={done.includes(id)} first={!i} />)}
          {extra.length ? (
            <Press onPress={() => setMore(!more)} label={more ? "לסגור את שיעורי ההעמקה" : `להעמקה: ${lessonsText(extra.length)}`}>
              <View style={{ flexDirection: "row", alignItems: "center", minHeight: 52, borderTopWidth: ids.length ? StyleSheet.hairlineWidth : 0, borderTopColor: c.separator }}>
                <Text style={[type.callout as any, { flex: 1, color: c.secondaryLabel }]}>{`להעמקה, לא חובה: ${lessonsText(extra.length)}`}</Text>
                <Icon sf={more ? "chevron.up" : "chevron.down"} md={more ? "expand_less" : "expand_more"} size={20} color={c.secondaryLabel} />
              </View>
            </Press>
          ) : null}
          {more ? extra.map(id => <LessonRow key={id} id={id} done={done.includes(id)} />) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

type Show = "stages" | "guides" | "saved";

export function Learn() {
  const c = useColors();
  const [show, setShow] = useState<Show>("stages");
  const [q, setQ] = useState("");
  const { current, stages } = useJourney();
  const { sample } = useUser();
  const own = useLessonsDone();
  const done = sample ? stages.flatMap(s => s.steps).filter(s => s.done && s.lessonId).map(s => s.lessonId!) : own;
  const items = useItems();
  const guides = items.filter(i => i.guideId);
  const word = q.trim();
  const card = { marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 20, borderCurve: "continuous" as const, borderWidth: 1, borderColor: c.separator, paddingHorizontal: 16, ...lift(c) };
  const list = (rows: typeof items) => <View style={card}>{rows.map((i, n) => <ItemRow key={i.id} item={i} first={n === 0} />)}</View>;
  const foundLessons = word ? training.flatMap(s => stageLessons(s).filter(id => (findLesson(id).title + s.title).includes(word)).map(id => ({ id, core: s.core.includes(id) }))) : [];
  const foundItems = word ? guides.filter(i => (i.title + i.line).includes(word)) : [];
  const saved = items.filter(i => i.saved && (i.guideId || i.lessonId));
  return (
    <Screen tab title="ללמוד">
      <View style={{ marginHorizontal: 20, minHeight: 50, flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: c.cell, borderRadius: 14, borderWidth: 1, borderColor: c.separator, paddingHorizontal: 14 }}>
        <Icon sf="magnifyingglass" md="search" size={20} color={c.secondaryLabel} />
        <TextInput value={q} onChangeText={setQ} placeholder="מה ללמוד היום?" placeholderTextColor={c.secondaryLabel} accessibilityLabel="חיפוש שיעור או מדריך"
          style={{ flex: 1, minWidth: 0, fontSize: 17, fontFamily: font.regular, color: c.label, textAlign: "right", writingDirection: "rtl", paddingVertical: 12 }} />
      </View>
      {word ? (
        foundLessons.length || foundItems.length ? (
          <>
            {foundLessons.length ? <View style={card}>{foundLessons.map((x, i) => <LessonRow key={x.id} {...x} done={done.includes(x.id)} first={!i} />)}</View> : null}
            {foundItems.length ? list(foundItems) : null}
          </>
        ) : <Empty sf="magnifyingglass" md="search" title="לא מצאנו" line="אפשר לנסות מילה אחרת, או לשאול את העוזר." action="לשאול את העוזר" href="/ask" />
      ) : (
        <>
          <ContinueCard />
          <Segmented<Show> value={show} onChange={setShow} options={[{ key: "stages", label: "מסלול הליבה" }, { key: "guides", label: "מדריכים" }, { key: "saved", label: "שמורים" }]} />
          {show === "stages" ? (
            <View style={{ gap: 14 }}>
              {training.map((s, i) => <StageCard key={s.id} stage={s} number={i + 1} here={i === current} done={done} />)}
            </View>
          ) : show === "guides" ? list(guides)
            : saved.length ? list(saved)
            : <Empty sf="bookmark" md="bookmark" title="עוד לא נשמר כלום" line="לוחצים על הסימנייה ליד מדריך, והוא מחכה כאן." />}
          <Section header="בדרך" footer="השיעורים ברצף, בשמע, עם כפתורים גדולים.">
            <Row title="מצב נסיעה" subtitle={`${audioLessons.length} שיעורים להאזנה`} href="/drive" />
          </Section>
        </>
      )}
    </Screen>
  );
}

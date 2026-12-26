// "תיק העבודות שלי": what the student can show a business owner. The list, and one asset with its short form
// (data/portfolio.ts), kept on this device. "שליחה" opens WhatsApp with the text; nothing is sent by itself.
import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter } from "expo-router";
import * as Linking from "expo-linking";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons, Done, Field, Fields, Note } from "@/components/form";
import { Progress } from "@/components/progress";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";
import { assetText, assets, findAsset, missing, isReady, portfolio, saveAsset } from "@/data/portfolio";
import { findLesson } from "@/data/lessons";
import { mine } from "@/data/mine";
import { whatsappUrl } from "@/data/whatsapp";
import { outOf } from "@/data/format";

export function Portfolio() {
  const c = useColors();
  const { filled } = portfolio.useStore();
  const ready = assets.filter(a => isReady(a.id, filled)).length;
  return (
    <Screen back title="תיק העבודות שלי" subtitle="מה שמראים לבעל עסק. לא תעודה, אלא עבודה.">
      <View style={{ paddingHorizontal: 20, gap: 8 }}>
        <Text style={[type.headline as any, { color: c.label }]}>{ready ? `${outOf(ready, assets.length)} מוכנים` : "[התחילי|התחל|מתחילים] מ״המשפט שלי״. שלוש דקות."}</Text>
        <Progress value={ready / assets.length} />
      </View>
      <Section footer="נשמר רק במכשיר הזה.">
        {assets.map(a => {
          const ok = isReady(a.id, filled);
          return <Row key={a.id} title={a.title} subtitle={a.line} value={ok ? "מוכן" : filled[a.id] ? "באמצע" : undefined} valueColor={ok ? c.green : undefined} href={`/asset/${a.id}`} />;
        })}
      </Section>
    </Screen>
  );
}

export function AssetScreen({ id }: { id: string }) {
  const router = useRouter();
  const a = findAsset(id);
  const [values, setValues] = useState<Record<string, string>>(() => (a && portfolio.get().filled[a.id]) || {});
  const [done, setDone] = useState<string>();
  const [gaps, setGaps] = useState<string[]>([]);
  if (!a) return <Screen back title="לא נמצא"><Note>אפשר לחזור לתיק העבודות.</Note></Screen>;
  const save = () => {
    const before = isReady(a.id, portfolio.get().filled);
    saveAsset(a.id, values);
    const now = isReady(a.id, portfolio.get().filled);
    if (now && !before) mine.win(`נכנס לתיק: ${a.title}`);
    setGaps(missing(a, values));
    setDone(now ? "מוכן ונשמר בתיק" : "נשמר. אפשר להמשיך אחר כך");
  };
  return (
    <Screen back title={a.title} subtitle={a.line}>
      <Fields footer="בלי פרטים אישיים של לקוחות, אלא אם אישרו.">
        {a.fields.map((f, i) => <Field key={f.key} label={f.label} placeholder={f.hint} value={values[f.key]} multiline last={i === a.fields.length - 1} onChange={v => { setValues(x => ({ ...x, [f.key]: v })); setDone(undefined); }} />)}
      </Fields>
      <Buttons>
        <Button flex title="לשמור" onPress={save} />
        <Button outline title="לשלוח בוואטסאפ" sf="message" md="chat" onPress={() => { save(); Linking.openURL(whatsappUrl(assetText(a, values))); }} />
      </Buttons>
      <Done text={done} />
      {done && gaps.length ? <View style={{ gap: 6 }}>{gaps.map(g => <Note key={g}>{g}</Note>)}</View> : null}
      {a.id === "strategy" ? (
        <Section header="לבנות את זה עם Si">
          <Row title="לבנות אסטרטגיה" subtitle="שמונה שאלות על העסק שלך" href="/strategy" />
        </Section>
      ) : null}
      <Section header="השיעור שמלמד את זה">
        <Row title={findLesson(a.lessonId).title} subtitle={findLesson(a.lessonId).course} onPress={() => router.push(`/lesson/${a.lessonId}`)} />
      </Section>
    </Screen>
  );
}

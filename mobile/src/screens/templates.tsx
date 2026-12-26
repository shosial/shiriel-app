// Message templates for every moment with a client (data/client-system.ts): a list by moment, and one template
// with its text, when to send it, and buttons to send it in WhatsApp or share it. The user fills the {placeholders}.
import { useState } from "react";
import { Share, View } from "react-native";
import { Text, TextInput } from "@/components/text";
import * as Linking from "expo-linking";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons, Done, Field, Fields, Note } from "@/components/form";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { say } from "@/data/address";
import { whatsappUrl } from "@/data/whatsapp";
import { templateGroups, templates } from "@/data/client-system";

export function Templates() {
  return (
    <Screen back title="תבניות הודעות" subtitle="הודעה מוכנה לכל רגע עם לקוח. [תשלימי את מה שבסוגריים ותשלחי|תשלים את מה שבסוגריים ותשלח|משלימים את מה שבסוגריים ושולחים].">
      {templateGroups.map(g => (
        <Section key={g.key} header={g.label}>
          {templates.filter(t => t.group === g.key).map(t => (
            <Row key={t.id} title={t.title} subtitle={t.when} href={`/template/${t.id}`} />
          ))}
        </Section>
      ))}
      <Note>הנוהל המלא, ולמה כל הודעה נשלחת מתי שהיא נשלחת, בשיעורים ״איך מדברים עם לקוחות״ ו״מהשיחה להצעה״.</Note>
    </Screen>
  );
}

const HOURS = "{ימים ושעות}";

export function TemplateDetail({ id }: { id: string }) {
  const c = useColors();
  const t = templates.find(x => x.id === id);
  const [text, setText] = useState(say(t?.text ?? ""));
  const [done, setDone] = useState<string>();
  // answer hours are each user's own choice (Shiriel, 16.12.2026); the field fills them into the text
  const [hours, setHours] = useState("");
  const asksHours = t?.text.includes(HOURS);
  const shown = hours.trim() ? text.split(HOURS).join(hours.trim()) : text;
  if (!t) return <Screen back title="לא נמצא"><Note>התבנית הזאת לא קיימת.</Note></Screen>;
  const open = shown.includes("{");
  return (
    <Screen back title={t.title} subtitle={`מתי: ${t.when}`}>
      <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 16, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, padding: 16 }}>
        <TextInput multiline value={shown} onChangeText={setText} accessibilityLabel="נוסח ההודעה"
          style={{ fontFamily: font.regular, fontSize: 17, lineHeight: 26, color: c.label, textAlign: "right", writingDirection: "rtl", minHeight: 160 }} />
      </View>
      {asksHours ? (
        <Fields header="שעות המענה שלך" footer="[בחרי|בחר|בוחרים] שעות שמתאימות לחיים שלך, והן נכנסות להודעה.">
          <Field label="שעות" value={hours} onChange={setHours} placeholder="למשל ראשון עד חמישי, 18:00-21:00" last />
        </Fields>
      ) : null}
      {open ? <Text style={[type.footnote as any, { color: c.orange, paddingHorizontal: 24 }]}>נשארו חלקים בסוגריים להשלים לפני ששולחים.</Text> : null}
      <Buttons>
        <Button flex title="שליחה בוואטסאפ" sf="paperplane" md="send"
          onPress={() => { Linking.openURL(whatsappUrl(shown)); setDone("נפתח וואטסאפ עם ההודעה"); }} />
        <Button outline title="שיתוף" sf="square.and.arrow.up" md="share" onPress={() => Share.share({ message: shown })} />
        <Button outline title="לנוסח המקורי" onPress={() => { setText(say(t.text)); setHours(""); setDone(undefined); }} />
      </Buttons>
      <Done text={done} />
    </Screen>
  );
}

// One lead. For the user's own lead: a button that opens WhatsApp with a first message that can be edited, the status,
// a note, a call in the calendar, and removing it. The sample leads have no phone, so WhatsApp opens without a number.
import { useState } from "react";
import { View } from "react-native";
import { Text, TextInput } from "@/components/text";
import { useRouter } from "expo-router";
import * as Linking from "expo-linking";
import { Screen } from "@/components/screen";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { Section, Row } from "@/components/grouped-list";
import { Button, Buttons, Done, Note } from "@/components/form";
import { Icon } from "@/components/icon";
import { shekel, statusLabel, type LeadStatus } from "@/data/demo";
import { mine, useLeads } from "@/data/mine";
import { useUser } from "@/data/user";
import { whatsappUrl } from "@/data/whatsapp";

export function LeadDetail({ id }: { id: string }) {
  const c = useColors();
  const router = useRouter();
  const { sample } = useUser();
  const l = useLeads().find(x => x.id === id);
  const [text, setText] = useState(l ? `היי ${l.name.split(" ")[0]}, ראיתי את ${l.business || "העסק שלך"} ואהבתי את ` : "");
  const [done, setDone] = useState<string>();
  if (!l) return <Screen back title="הליד לא נמצא"><Note>אפשר לחזור לרשימה ולבחור שוב.</Note></Screen>;
  return (
    <Screen title={l.name} back>
      <View style={{ marginHorizontal: 20, gap: 10 }}>
        <Text style={[type.section as any, { color: c.label }]}>הודעה בוואטסאפ</Text>
        <TextInput value={text} onChangeText={setText} multiline accessibilityLabel="נוסח ההודעה"
          style={{ fontFamily: font.regular, fontSize: 17, lineHeight: 25, color: c.label, textAlign: "right", writingDirection: "rtl", minHeight: 96, textAlignVertical: "top", backgroundColor: c.cell, borderRadius: 16, borderWidth: 1, borderColor: c.separator, padding: 14 }} />
        <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>[תשלימי|תשלים|משלימים] במשהו אמיתי שראית אצלם, ובסוף שאלה קלה. ההודעה נשלחת רק אחרי לחיצה על שליחה בוואטסאפ.</Text>
      </View>
      <Buttons>
        <Button flex title="לפתוח בוואטסאפ" sf="message" md="chat" onPress={() => { Linking.openURL(whatsappUrl(text, l.phone)); setDone("וואטסאפ נפתח עם ההודעה"); }} />
      </Buttons>
      <Done text={done} />
      {l.note ? (
        <View style={{ marginHorizontal: 20, backgroundColor: c.cell, borderRadius: 14, padding: 18, gap: 6, borderStartWidth: 3, borderStartColor: c.label }}>
          <Text style={[type.footnote as any, { color: c.secondaryLabel }]}>הפתק שלי</Text>
          <Text style={{ fontFamily: font.regular, fontSize: 16, lineHeight: 24, color: c.label, writingDirection: "rtl" }}>{l.note}</Text>
        </View>
      ) : null}
      <Section header="פרטים">
        {l.business ? <Row title="עסק" value={l.business} /> : null}
        {l.phone ? <Row title="טלפון" value={l.phone} /> : null}
        <Row title="מקור" value={l.source} />
        {sample ? <Row title="סטטוס" value={statusLabel[l.status]} /> : null}
        {l.price ? <Row title="מחיר חודשי" value={shekel(l.price)} /> : null}
        {l.next ? <Row title="הצעד הבא" value={l.next} /> : null}
      </Section>
      {l.status === "lost" ? <Note>סירוב אחד לא אומר שום דבר עליך. רוב העסקים צריכים עוד זמן, ואפשר לחזור אליהם עם רעיון חדש. הצעד הבא: [תפני|תפנה|לפנות] לעוד עסק אחד היום.</Note> : null}
      {!sample ? (
        <Section header="איפה זה עומד">
          {(Object.keys(statusLabel) as LeadStatus[]).map(s => (
            <Row key={s} title={statusLabel[s]} onPress={() => mine.updateLead(l.id, { status: s })}
              accessory={l.status === s ? <Icon sf="checkmark" md="check" size={20} color={c.tint} weight="bold" /> : undefined} />
          ))}
        </Section>
      ) : null}
      <Section header="פעולות">
        <Row title="קביעת שיחה" sf="calendar.badge.plus" md="event" href="/calendar" />
        <Row title="הצעת מחיר" sf="doc.richtext" md="request_quote" href="/quote" />
        {sample ? <Row title="שליחת חוזה לחתימה" sf="signature" md="draw" href="/contract/k2" /> : null}
        {!sample ? <Row title="למחוק את הליד" sf="trash" md="delete" onPress={() => { router.back(); mine.removeLead(l.id); }} /> : null}
      </Section>
    </Screen>
  );
}

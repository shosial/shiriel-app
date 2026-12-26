// "יומן ושיחות שקבעתי": upcoming meetings (from the booking link or added by hand), WhatsApp reminders
// a day before and half an hour before, and a personal calendar feed for Google/Apple without permissions.
import { useState } from "react";
import { View, StyleSheet } from "react-native";
import { Text } from "@/components/text";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Field, Fields, Button, Buttons, Done, Note } from "@/components/form";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import * as Linking from "expo-linking";
import { Empty } from "@/components/empty";
import { isoDay, mine, useMeetings } from "@/data/mine";
import { useUser } from "@/data/user";
import { calendarUrl, parseWhen } from "@/data/links";
import { Press } from "@/components/press";

export function Calendar() {
  const c = useColors();
  const [adding, setAdding] = useState(false);
  const [done, setDone] = useState<string>();
  const { sample } = useUser();
  const meetings = useMeetings();
  const [form, setForm] = useState({ who: "", date: "", time: "" });
  const [error, setError] = useState<string>();
  const save = () => {
    const when = parseWhen(form.date, form.time, isoDay());
    if (!form.who.trim()) return setError("חסר שם: עם מי השיחה?");
    if (!when) return setError("צריך תאריך ושעה, למשל 28.12 ו-10:30");
    const [date, time] = when.split("T");
    mine.addMeeting({ title: `שיחה עם ${form.who.trim()}`, date, time });
    setAdding(false); setError(undefined); setDone("נשמר. אפשר להוסיף גם ליומן גוגל, כדי לקבל תזכורת בטלפון.");
  };
  const days = [...new Set(meetings.map(m => m.day))];
  return (
    <Screen back title="יומן" subtitle={sample ? "השיחות והפגישות שלך. תזכורת בוואטסאפ יום לפני וחצי שעה לפני." : undefined}>
      {!meetings.length && !adding ? <Empty sf="calendar" md="event" title="היומן פנוי" line="הצעד הראשון: [קבעי|קבע|לקבוע] שיחה קצרה עם עסק אחד. [תרשמי|תרשום|רושמים] אותה כאן, ובלחיצה היא נכנסת גם ליומן גוגל." action="לקבוע שיחה" onPress={() => { setAdding(true); setDone(undefined); }} lessonId="sales-1" /> : null}
      {days.map(d => (
        <View key={d} style={{ gap: 4 }}>
          <Text style={[type.headline as any, { color: c.label, fontFamily: font.display, fontSize: 21, paddingHorizontal: 20 }]}>{d}</Text>
          <View style={{ paddingHorizontal: 20 }}>
            {meetings.filter(m => m.day === d).map((m, i) => (
              <View key={m.id} style={{ flexDirection: "row", gap: 16, paddingVertical: 12, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: c.separator }}>
                <Text style={{ fontFamily: font.num, fontSize: 15, lineHeight: 23, color: c.label, width: 46 }}>{m.time}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[type.body as any, { color: c.label }]}>{m.title}</Text>
                  {m.sub ? <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{m.sub}</Text> : null}
                  {m.start ? (
                    <Press label="להוסיף ליומן גוגל" onPress={() => Linking.openURL(calendarUrl(m.title, m.start!))} style={{ alignSelf: "flex-start", paddingVertical: 6 }}>
                      <Text style={[type.callout as any, { color: c.label, fontFamily: font.medium, textDecorationLine: "underline" }]}>להוסיף ליומן גוגל</Text>
                    </Press>
                  ) : null}
                </View>
                {m.source === "booking" ? <Text style={{ fontFamily: font.regular, fontSize: 14, color: c.secondaryLabel }}>נקבע בקישור</Text> : null}
              </View>
            ))}
          </View>
        </View>
      ))}

      {adding ? (
        <>
          <Fields header="שיחה חדשה">
            <Field label="עם מי" placeholder="שם הליד או הלקוח" onChange={who => setForm({ ...form, who })} />
            <Field label="תאריך" placeholder="למשל 28.12" onChange={date => setForm({ ...form, date })} />
            <Field label="שעה" placeholder="למשל 10:30" last onChange={time => setForm({ ...form, time })} />
          </Fields>
          <Buttons><Button flex title="שמירה" onPress={sample ? () => { setAdding(false); setDone("נשמר"); } : save} /></Buttons>
        </>
      ) : !meetings.length ? null : <Buttons><Button flex title="שיחה חדשה" sf="plus" md="add" onPress={() => setAdding(true)} /></Buttons>}
      {error && adding ? <Text style={[type.callout as any, { color: c.red, paddingHorizontal: 20 }]}>{error}</Text> : null}
      <Done text={done} />

      {sample ? <Section header="היומן שלך בטלפון" footer="בלי לתת הרשאות לחשבון: [הוסיפי|הוסף|מוסיפים] פעם אחת את הקישור, וכל שיחה חדשה נכנסת לבד ליומן של גוגל או של אפל.">
        <Row title="הוספה ליומן גוגל" sf="calendar.badge.plus" md="event" onPress={() => setDone("הקישור הועתק. [הדביקי|הדבק|מדביקים] אותו ביומן גוגל ← הוספת יומן ← מכתובת URL")} />
        <Row title="הוספה ליומן של אפל" sf="calendar.badge.plus" md="event" onPress={() => setDone("נפתח היומן של אפל עם המינוי")} />
      </Section> : null}
      <Section>
        <Row title="קישור לקביעת פגישות" subtitle="הלקוחות בוחרים שעה פנויה לבד" sf="link" md="link" href="/booking" />
      </Section>
    </Screen>
  );
}

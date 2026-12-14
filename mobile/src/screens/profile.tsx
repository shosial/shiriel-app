// The profile, opened from the photo in the top bar: who I am and my package, then my things
// (milestones, money, saved), the community and events (coming), the WhatsApp assistant, and settings.
import { Text, View } from "react-native";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Avatar } from "@/components/app-header";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { me } from "@/data/demo";
import { myPlan, planName } from "@/data/plans";

export function Profile() {
  const c = useColors();
  return (
    <Screen back title="הפרופיל שלי">
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: 20 }}>
        <Avatar size={68} />
        <View style={{ gap: 2 }}>
          <Text style={{ fontFamily: font.display, fontSize: 28, color: c.label }}>{me.name} לוי</Text>
          <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>חבילת {planName(myPlan)} · מאז אוקטובר 2026</Text>
        </View>
      </View>
      <Section header="התראות">
        <Row title="שיריאל ענתה על השאלה שלך על מחירים" subtitle="לפני שעה" href="/ask" />
        <Row title="נפתח שיעור חדש: מה עונים כשמבקשים מחיר" subtitle="היום" href="/lesson/l9" />
        <Row title="מפגש ליווי קבוצתי מחר ב-18:00" subtitle="בזום" href="/calendar" />
      </Section>
      <Section header="שלי">
        <Row title="ציוני דרך" href="/milestones" />
        <Row title="הכסף שלי" href="/money" />
        <Row title="החבילה שלי" value={planName(myPlan)} href="/plans" />
      </Section>
      <Section header="ביחד">
        <Row title="הקהילה" subtitle="שאלות, הצלחות ועזרה הדדית" value="בקרוב" href="/soon/community" />
        <Row title="אירועים ומפגשים" subtitle="מפגש קבוצתי כל שבוע" href="/calendar" />
        <Row title="העוזר האישי בוואטסאפ" href="/ask" />
      </Section>
      <Section header="חשבון">
        <Row title="הגדרות" href="/settings" />
      </Section>
    </Screen>
  );
}

// The profile, opened from the photo in the top bar: who I am and my package, then my things
// (milestones, money, saved), the people around me (community, weekly lives, mentor, 1:1), and settings.
// The people parts are what the packages differ in: outside the user's package they show a lock chip
// and open a taste of what is inside (screens/together.tsx). Content is never locked.
import { View } from "react-native";
import { Text } from "@/components/text";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Avatar } from "@/components/app-header";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";
import { useName, useUser } from "@/data/user";
import { useStreak } from "@/data/mine";
import { daysText } from "@/data/format";
import { features, has, myPlan, planName, type Feature } from "@/data/plans";
import { LockChip } from "@/components/journey";
import { useViewAs } from "@/theme/look";

// what opens each "together" feature when the user has it
const together: [Feature, string][] = [["community", "/together"], ["lives", "/together"], ["mentor", "/ask"], ["oneOnOne", "/booking"]];

export function Profile() {
  const c = useColors();
  const viewAs = useViewAs();
  const { sample } = useUser();
  const name = useName();
  const streak = useStreak();
  return (
    <Screen back title="הפרופיל שלי">
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: 20 }}>
        <Avatar size={68} />
        <View style={{ gap: 2 }}>
          <Text style={{ fontFamily: font.display, fontSize: 28, color: c.label }}>{sample ? `${name} לוי` : name || "הפרופיל שלי"}</Text>
          <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{`חבילת ${planName(myPlan)}${sample ? " · מאז אוקטובר 2026" : streak.days ? ` · ${daysText(streak.days)} ברצף` : ""}`}</Text>
        </View>
      </View>
      {sample ? <Section header="התראות">
        {has("mentor") ? <Row title="המנטור ענה על השאלה שלך על מחירים" subtitle="לפני שעה" href="/ask" /> : null}
        <Row title="נפתח שיעור חדש: מה עונים כשמבקשים מחיר" subtitle="היום" href="/lesson/l9" />
        {has("lives") ? <Row title="לייב שבועי מחר ב-18:00" subtitle="בזום" href="/calendar" /> : null}
      </Section> : null}
      <Section header="שלי">
        <Row title="ציוני דרך" href="/milestones" />
        <Row title="הכסף שלי" href="/money" />
        <Row title="החבילה שלי" value={planName(myPlan)} href="/plans" />
      </Section>
      <Section header="ביחד">
        {together.map(([f, href]) => {
          const ok = has(f);
          return <Row key={f} title={features[f].title} subtitle={features[f].line} href={ok ? href : "/together"}
            accessory={ok ? undefined : <LockChip plan={features[f].plan} />} />;
        })}
        <Row title="העוזר של Si בוואטסאפ" subtitle="בכל החבילות" href="/ask" />
      </Section>
      {viewAs ? (
        <Section header="צוות">
          <Row title="ניהול המערכת" subtitle="תלמידים, בקשות, תשלומים וגישה" href="/admin" />
        </Section>
      ) : null}
      <Section header="חשבון">
        <Row title="הגדרות" href="/settings" />
      </Section>
    </Screen>
  );
}

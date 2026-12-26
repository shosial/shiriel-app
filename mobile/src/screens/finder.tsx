// "מאתר עסקים שצריכים אותך": the manual method now, and what the automatic finder will do (data/finder.ts).
import { View } from "react-native";
import { Text } from "@/components/text";
import * as Linking from "expo-linking";
import { Screen } from "@/components/screen";
import { Section, Row } from "@/components/grouped-list";
import { Note } from "@/components/form";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";
import { finder, finderReady } from "@/data/finder";

function Part({ title, text }: { title: string; text: string }) {
  const c = useColors();
  return (
    <View style={{ paddingHorizontal: 20, gap: 8 }}>
      <Text accessibilityRole="header" style={[type.section as any, { color: c.label, writingDirection: "rtl" }]}>{title}</Text>
      <Text selectable style={[type.body as any, { color: c.label, writingDirection: "rtl" }]}>{text}</Text>
    </View>
  );
}

export function Finder() {
  return (
    <Screen back title={finder.title} subtitle={finder.link}>
      <Part {...finder.free} />
      <Section>
        <Row title="לפתוח את מדריך ההודעה" subtitle="נפתח בדפדפן" sf="book" md="menu_book" onPress={() => Linking.openURL(finder.guideUrl)} />
        <Row title="לרשום את העסקים שמצאתי" subtitle="ברשימת הלידים שלך" sf="person.crop.circle.badge.plus" md="person_add" href="/leads" />
      </Section>
      <Part {...finder.paid} />
      {finderReady ? null : <Note>החיפוש האוטומטי עוד לא נבנה, ולכן עדיין לא פועל. בינתיים [תמצאי|תמצא|מוצאים] עסקים בשיטה הידנית.</Note>}
    </Screen>
  );
}

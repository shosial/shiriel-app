// The idea the whole path stands on (Shiriel, 24.12.2026): the student builds a business of their own, and it is their first
// client. HowItWorks is the first screen a new user sees, before the questions: the five stations of the method, from Shiriel's
// brief, so change them only with Shiriel. OwnBusiness is the short reminder above the map in "המסלול שלי".
import { View } from "react-native";
import { Text } from "@/components/text";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";

export function OwnBusiness() {
  const c = useColors();
  return (
    <View style={{ gap: 6, borderStartWidth: 3, borderStartColor: c.tint, paddingStart: 16 }}>
      <Text style={{ fontFamily: font.display, fontSize: 21, lineHeight: 28, color: c.label, writingDirection: "rtl" }}>הלקוח הראשון שלך הוא העסק שלך</Text>
      <Text style={[type.callout as any, { color: c.secondaryLabel, lineHeight: 24, writingDirection: "rtl" }]}>
        כל מה שלומדים עושים קודם בו: אפיון, הצעה, עמוד ותוכן. ככה רואים בעצמך מה עובד, ולעסקים יש מה לראות. ובמקביל פונים אליהם, כבר מהתחנות הראשונות.
      </Text>
    </View>
  );
}

// the method in five stations. The student is spoken to in the singular, in words that fit women and men
const story = [
  { title: "אפיון לעצמך", line: "במה החוזק שלך, ואילו עסקים מתאימים לך." },
  { title: "ההצעה שלך", line: "הצעה ברורה, עם מחיר וביטחון." },
  { title: "תוכן לעצמך", line: "מראים לעולם מה יש לך לתת, לפני שמבקשים מעסק לסמוך עליך." },
  { title: "פנייה לעסקים", line: "הודעה אישית, לא ספאם." },
  { title: "לקוחות מהעבודה עצמה", line: "מהתוכן, מהפנייה ומהמעקב." },
];

export function HowItWorks() {
  const c = useColors();
  const text = { color: c.label, writingDirection: "rtl" as const };
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 10 }}>
        <Text style={[type.headline as any, { color: c.accent }]}>איך זה עובד</Text>
        <Text accessibilityRole="header" style={{ ...text, fontFamily: font.display, fontSize: 28, lineHeight: 36 }}>כאן לא לומדים על עסק של מישהו אחר. בונים את העסק שלך, שלב אחרי שלב.</Text>
      </View>
      <View>
        {story.map((s, i) => (
          <View key={s.title} style={{ flexDirection: "row", gap: 14 }}>
            <View style={{ alignItems: "center", width: 28 }}>
              <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: c.tint }}>
                <Text style={{ fontFamily: font.bold, fontSize: 15, color: c.onTint }}>{i + 1}</Text>
              </View>
              {i < story.length - 1 ? <View style={{ flex: 1, width: 2, backgroundColor: c.separator, marginVertical: 3 }} /> : null}
            </View>
            <View style={{ flex: 1, paddingBottom: 14 }}>
              <Text style={[type.headline as any, { ...text, lineHeight: 27 }]}>{s.title}</Text>
              <Text style={[type.body as any, { ...text, color: c.secondaryLabel, lineHeight: 25 }]}>{s.line}</Text>
            </View>
          </View>
        ))}
      </View>
      <Text style={[type.body as any, { ...text, lineHeight: 27, fontFamily: font.bold }]}>כל תחנה מסתיימת בנכס אמיתי של העסק שלך. הלקוח הראשון הוא ההוכחה שהשיטה עובדת.</Text>
      <Text style={[type.subhead as any, { ...text, color: c.secondaryLabel, lineHeight: 22 }]}>מה שמקבלים כאן הוא מסלול, כלים וצעדים ברורים. לקוחות והכנסה תלויים בעבודה שלך ובשוק, ואי אפשר להבטיח אותם.</Text>
    </View>
  );
}

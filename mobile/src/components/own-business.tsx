// The idea the whole path stands on, in three lines (Shiriel, 24.12.2026): the student builds a business of their own, and it
// is their first client. HowItWorks is the first screen a new user sees, before the questions: the words are Shiriel's, exactly as
// written, so change them only with Shiriel. OwnBusiness is the short reminder above the map in "המסלול שלי".
import { Text, View } from "react-native";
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

const story = [
  "קודם עושים אפיון לעצמכם ובונים הצעה אחת ברורה.",
  "אחר כך מתחילים לעשות תוכן לעצמכם, בעמוד שלכם, כדי שעסקים יראו מי אתם ומה אתם יודעים.",
  "במקביל פונים לעסקים עם מה שבניתם.",
  "ככה מגיעים הלקוחות הראשונים: מהעבודה עצמה, לא מהבטחות.",
];

export function HowItWorks() {
  const c = useColors();
  const text = { color: c.label, writingDirection: "rtl" as const };
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 10 }}>
        <Text style={[type.headline as any, { color: c.accent }]}>איך זה עובד</Text>
        <Text accessibilityRole="header" style={{ ...text, fontFamily: font.display, fontSize: 28, lineHeight: 36 }}>אתם לא לומדים על עסק של מישהו אחר. אתם בונים את העסק שלכם, שלב אחרי שלב.</Text>
      </View>
      <View>
        {story.map((line, i) => (
          <View key={line} style={{ flexDirection: "row", gap: 14 }}>
            <View style={{ alignItems: "center", width: 14, paddingTop: 7 }}>
              <View style={{ width: 13, height: 13, borderRadius: 7, backgroundColor: i === story.length - 1 ? c.accent : c.tint }} />
              {i < story.length - 1 ? <View style={{ flex: 1, width: 2, backgroundColor: c.separator, marginTop: 4 }} /> : null}
            </View>
            <Text style={[type.body as any, { ...text, flex: 1, lineHeight: 27, paddingBottom: 14 }]}>{line}</Text>
          </View>
        ))}
      </View>
      <Text style={[type.body as any, { ...text, lineHeight: 27, fontFamily: font.bold }]}>כל תחנה במסלול מסתיימת בנכס אמיתי של העסק שלכם, ובסוף יש לכם הצעה, תוכן, תיק עבודות ולקוח ראשון שמשלם.</Text>
    </View>
  );
}

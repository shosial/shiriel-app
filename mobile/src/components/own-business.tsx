// The idea the whole path stands on, in three lines (Shiriel, 24.12.2026): the student builds a business of their own, and it
// is their first client. Shown when the path is built and above the map in "המסלול שלי".
import { Text, View } from "react-native";
import { useColors } from "@/theme/colors";
import { font, type } from "@/theme/type";

export function OwnBusiness() {
  const c = useColors();
  return (
    <View style={{ gap: 6, borderStartWidth: 3, borderStartColor: c.tint, paddingStart: 16 }}>
      <Text style={{ fontFamily: font.display, fontSize: 21, lineHeight: 28, color: c.label, writingDirection: "rtl" }}>הלקוח הראשון שלך הוא העסק שלך</Text>
      <Text style={[type.callout as any, { color: c.secondaryLabel, lineHeight: 24, writingDirection: "rtl" }]}>
        כל מה שלומדים עושים קודם בו: אפיון, הצעה, עמוד ותוכן. ככה רואים בעצמך מה עובד, ובעלי עסקים רואים עבודה אמיתית עוד לפני שפנית אליהם.
      </Text>
    </View>
  );
}

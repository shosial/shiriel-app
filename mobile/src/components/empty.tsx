// An empty screen that helps: why it is empty, the first small step, one clear button, and sometimes a lesson to start from.
import { View } from "react-native";
import { Text } from "@/components/text";
import { useRouter, type Href } from "expo-router";
import { Press } from "./press";
import { Icon } from "./icon";
import { Button } from "./form";
import { useColors, lift } from "@/theme/colors";
import { type } from "@/theme/type";
import { findLesson } from "@/data/lessons";
import { useUser } from "@/data/user";

export function Empty({ sf, md, title, line, action, href, onPress, lessonId }: {
  sf: string; md: string; title: string; line: string; action?: string; href?: Href; onPress?: () => void; lessonId?: string;
}) {
  const c = useColors();
  const router = useRouter();
  return (
    <View style={{ marginHorizontal: 20, padding: 22, gap: 14, backgroundColor: c.cell, borderRadius: 20, borderCurve: "continuous", borderWidth: 1, borderColor: c.separator, ...lift(c) }}>
      <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: c.soft, alignItems: "center", justifyContent: "center" }}>
        <Icon sf={sf} md={md} size={24} color={c.onSoft} />
      </View>
      <View style={{ gap: 6 }}>
        <Text style={[type.title3 as any, { color: c.label, writingDirection: "rtl" }]}>{title}</Text>
        <Text style={[type.body as any, { color: c.secondaryLabel, lineHeight: 25, writingDirection: "rtl" }]}>{line}</Text>
      </View>
      {action ? <Button title={action} onPress={onPress ?? (() => href && router.push(href))} /> : null}
      {lessonId ? (
        <Press role="link" label={`השיעור: ${findLesson(lessonId).title}`} onPress={() => router.push(`/lesson/${lessonId}`)}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon sf="play.circle" md="play_circle" size={20} color={c.label} />
            <Text style={[type.callout as any, { color: c.label, flex: 1, textDecorationLine: "underline" }]}>השיעור שעוזר להתחיל: {findLesson(lessonId).title}</Text>
          </View>
        </Press>
      ) : null}
    </View>
  );
}

// over a tool that still shows made-up details to a new user
export function ExampleNote() {
  const c = useColors();
  if (useUser().sample) return null;
  return (
    <View style={{ marginHorizontal: 20, flexDirection: "row", alignItems: "flex-start", gap: 10, backgroundColor: c.soft, borderRadius: 14, borderCurve: "continuous", padding: 14 }}>
      <Icon sf="info.circle" md="info" size={20} color={c.onSoft} />
      <Text style={[type.callout as any, { color: c.onSoft, flex: 1, writingDirection: "rtl" }]}>הפרטים כאן הם דוגמה, כדי לראות איך הכלי עובד. בהמשך יופיעו כאן הנתונים שלך.</Text>
    </View>
  );
}

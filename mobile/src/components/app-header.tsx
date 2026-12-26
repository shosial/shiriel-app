// The bar at the top of every tab: the user's initial (opens the profile), the Si mark, and "עזרה".
// The "ניהול" chip shows only to a team member who came in through the team dashboard (/admin), never to a student.
import { View } from "react-native";
import { Text } from "@/components/text";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useColorScheme } from "react-native";
import { Press } from "./press";
import { Icon } from "./icon";
import { HelpButton } from "./help";
import { useColors } from "@/theme/colors";
import { font } from "@/theme/type";
import { useName } from "@/data/user";
import { useViewAs } from "@/theme/look";

export function Avatar({ size = 38 }: { size?: number }) {
  const c = useColors();
  const name = useName();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.tint, alignItems: "center", justifyContent: "center" }}>
      {name ? <Text style={{ fontFamily: font.display, fontSize: size * 0.46, color: c.onTint }}>{name[0]}</Text>
        : <Icon sf="person" md="person" size={size * 0.56} color={c.onTint} />}
    </View>
  );
}

export function AppHeader() {
  const c = useColors();
  const router = useRouter();
  const dark = useColorScheme() === "dark";
  const viewAs = useViewAs();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, height: 44 }}>
      <Press role="link" label="הפרופיל שלי" onPress={() => router.push("/profile")}><Avatar /></Press>
      <Image source={require("../../assets/brand/si-mark.png")} accessibilityLabel="Si שיווק חכם"
        style={{ width: 32, height: 32, borderRadius: 7, borderWidth: dark ? 1 : 0, borderColor: c.separator }} contentFit="contain" />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        {viewAs ? (
          <Press role="link" label="מעבר לניהול המערכת" onPress={() => router.push("/admin")}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: c.tint, borderRadius: 12, paddingHorizontal: 10, height: 32 }}>
              <Icon sf="person.2" md="groups" size={16} color={c.onTint} />
              <Text style={{ fontFamily: font.bold, fontSize: 14, color: c.onTint }}>ניהול</Text>
            </View>
          </Press>
        ) : null}
        <HelpButton />
      </View>
    </View>
  );
}

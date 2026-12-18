// The bar at the top of every tab: the user's photo (opens the profile) with the notifications bell,
// the Si mark in the middle, and search. Like a real app's chrome, so the screens feel lived in.
import { Text, View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useColorScheme } from "react-native";
import { Press } from "./press";
import { Icon } from "./icon";
import { useColors } from "@/theme/colors";
import { font } from "@/theme/type";
import { me } from "@/data/demo";
import { useViewAs } from "@/theme/look";

export function Avatar({ size = 34 }: { size?: number }) {
  const c = useColors();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.tint, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontFamily: font.display, fontSize: size * 0.46, color: c.onTint }}>{me.name[0]}</Text>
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
      <Press role="link" label="חיפוש בספרייה" onPress={() => router.navigate("/library")}>
        <View style={{ width: 38, height: 38, borderRadius: 12, borderWidth: 1, borderColor: c.separator, alignItems: "center", justifyContent: "center" }}>
          <Icon sf="magnifyingglass" md="search" size={19} color={c.label} />
        </View>
      </Press>
      <Image source={require("../../assets/brand/si-mark.png")} accessibilityLabel="Si שיווק חכם"
        style={{ width: 32, height: 32, borderRadius: 7, borderWidth: dark ? 1 : 0, borderColor: c.separator }} contentFit="contain" />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        {viewAs ? (
          // a team member looking at the app as a student: one tap back to the team dashboard
          <Press role="link" label="מעבר לניהול המערכת" onPress={() => router.push("/admin")}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: c.tint, borderRadius: 12, paddingHorizontal: 10, height: 30 }}>
              <Icon sf="person.2" md="groups" size={15} color={c.onTint} />
              <Text style={{ fontFamily: font.bold, fontSize: 13, color: c.onTint }}>ניהול</Text>
            </View>
          </Press>
        ) : null}
        <Press role="link" label="התראות, 3 חדשות" onPress={() => router.push("/profile")}>
          <View>
            <Icon sf="bell" md="notifications" size={22} color={c.label} />
            <View style={{ position: "absolute", top: -5, right: -7, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: c.accent, alignItems: "center", justifyContent: "center", paddingHorizontal: 3 }}>
              <Text style={{ fontFamily: font.numMedium, fontSize: 10, color: "#fff" }}>3</Text>
            </View>
          </View>
        </Press>
        <Press role="link" label="הפרופיל שלי" onPress={() => router.push("/profile")}><Avatar /></Press>
      </View>
    </View>
  );
}

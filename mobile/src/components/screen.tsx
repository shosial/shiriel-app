// A scrolling screen on the grouped background. On iPhone/Android the large title comes from the
// native navigation bar; on the web we draw the same large title at the top of the content.
// `example`: the screen still shows made-up details, and says so to a new user.
// "עזרה" is in the same corner on every screen (components/help.tsx), and the first visit explains the screen in one sentence.
// `tab`: the main screen of a tab draws the app bar (photo, mark, help) and its own large title everywhere.
import { Pressable, ScrollView, View } from "react-native";
import { Text } from "@/components/text";
import { router } from "expo-router";
import { Icon } from "./icon";
import type { ReactNode } from "react";
import { useColors } from "@/theme/colors";
import { type } from "@/theme/type";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppHeader } from "./app-header";
import { ExampleNote } from "./empty";
import { FirstTime, HelpButton } from "./help";

export function Screen({ title, subtitle, back, tab, example, children }: { title: string; subtitle?: string; back?: boolean; tab?: boolean; example?: boolean; children: ReactNode }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const web = process.env.EXPO_OS === "web" || !!tab;
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1, backgroundColor: c.groupedBackground }}
      contentContainerStyle={{ paddingBottom: 40, gap: 32, width: "100%", maxWidth: 680, alignSelf: "center" }}
    >
      {tab ? <View style={{ paddingTop: insets.top + 8, marginBottom: -14 }}><AppHeader /></View> : null}
      {(web || subtitle) && (
        <View style={{ paddingHorizontal: 20, paddingTop: web ? 12 : 0, gap: 4 }}>
          {web && back ? (
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 6 }}>
            <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} accessibilityRole="button" accessibilityLabel="חזרה"
              style={{ flexDirection: "row", alignItems: "center", gap: 2, minHeight: 44, paddingEnd: 12 }}>
              <Icon sf="" md="chevron_right" size={26} color={c.tint} />
              <Text style={{ fontSize: 17, color: c.tint }}>חזרה</Text>
            </Pressable>
            <HelpButton />
            </View>
          ) : null}
          {web && <Text accessibilityRole="header" style={[type.largeTitle as any, { color: c.label }]}>{title}</Text>}
          {subtitle ? <Text style={[type.subhead as any, { color: c.secondaryLabel }]}>{subtitle}</Text> : null}
        </View>
      )}
      <FirstTime />
      {example ? <ExampleNote /> : null}
      {children}
    </ScrollView>
  );
}

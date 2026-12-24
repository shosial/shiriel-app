import { useState } from "react";
import { useColorScheme, View } from "react-native";
import { useFonts } from "expo-font";
import { fontFiles } from "@/theme/type";
import { ThemeProvider, DarkTheme, DefaultTheme } from "expo-router/react-navigation";
import AppTabs from "@/components/app-tabs";
import { Intro } from "@/components/intro";
import { usePathname } from "expo-router";
import { Onboarding } from "@/screens/onboarding";
import { useUser } from "@/data/user";

// The app is Hebrew, right to left. On iPhone/Android this is set in app.json (expo-localization forcesRTL);
// on the web the page direction is set here.
if (process.env.EXPO_OS === "web" && typeof document !== "undefined") {
  document.documentElement.lang = "he";
  document.documentElement.dir = "rtl";
}

// pages a client or the team opens from a link: no welcome questions there
const noWelcome = /^\/(approve|sign|admin)(\/|$)/;

export default function RootLayout() {
  const scheme = useColorScheme();
  // the brand fonts (Assistant, Poppins); the first frame waits for them so text never jumps
  const [fontsReady] = useFonts(fontFiles);
  // the opening animation of the logo, once per launch, over the first screen
  const [intro, setIntro] = useState(true);
  // a new user answers four short questions first; until then the app itself waits underneath
  const { onboarded } = useUser();
  const at = usePathname();
  const welcome = !onboarded && !noWelcome.test(at);
  if (!fontsReady) return null;
  return (
    <ThemeProvider value={scheme === "dark" ? DarkTheme : DefaultTheme}>
      {/* on the web, lang + dir tell react-native-web to lay out and align text right to left */}
      <View style={{ flex: 1 }} {...({ lang: "he", dir: "rtl" } as object)}>
        <View style={{ flex: 1 }} aria-hidden={welcome || undefined}><AppTabs /></View>
        {welcome ? <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 }}><Onboarding /></View> : null}
        {intro ? <Intro onDone={() => setIntro(false)} /> : null}
      </View>
    </ThemeProvider>
  );
}

// Native tab bar (UITabBar on iPhone, Material bar on Android) with SF Symbols / Material icons.
// The tabs (14.12.2026): home, library, my path, the assistant, my business.
import { NativeTabs } from "expo-router/native-tabs";
import { useColors } from "@/theme/colors";

export default function AppTabs() {
  const c = useColors();
  return (
    <NativeTabs tintColor={c.tint}>
      <NativeTabs.Trigger name="(home)">
        <NativeTabs.Trigger.Icon sf={{ default: "house", selected: "house.fill" }} md="home" />
        <NativeTabs.Trigger.Label>בית</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(library)">
        <NativeTabs.Trigger.Icon sf={{ default: "books.vertical", selected: "books.vertical.fill" }} md="local_library" />
        <NativeTabs.Trigger.Label>ספרייה</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(learn)">
        <NativeTabs.Trigger.Icon sf={{ default: "point.topleft.down.to.point.bottomright.curvepath", selected: "point.topleft.down.to.point.bottomright.curvepath.fill" }} md="route" />
        <NativeTabs.Trigger.Label>המסלול שלי</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(assistant)">
        <NativeTabs.Trigger.Icon sf={{ default: "text.bubble", selected: "text.bubble.fill" }} md="forum" />
        <NativeTabs.Trigger.Label>העוזר</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(business)">
        <NativeTabs.Trigger.Icon sf={{ default: "briefcase", selected: "briefcase.fill" }} md="work" />
        <NativeTabs.Trigger.Label>העסק שלי</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

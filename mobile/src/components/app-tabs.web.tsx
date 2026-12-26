// The tab bar on the web: a white bar with soft corners at the bottom, under the content and never over it (24.12.2026).
// The icon stands above the label, each in its own box; a tab is as wide as its words need. One tap always opens the tab's
// main screen: `resetOnFocus` clears what was open there before, and a tap on the tab that is already open goes back to its main screen.
import { Tabs, TabList, TabTrigger, TabSlot, type TabTriggerSlotProps } from "expo-router/ui";
import { Pressable, View } from "react-native";
import { Text } from "@/components/text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "./icon";
import { useColors } from "@/theme/colors";
import { font } from "@/theme/type";
import { tabs } from "./tabs";

type ButtonProps = Omit<TabTriggerSlotProps, "ref"> & { label: string; md: string };
function TabButton({ label, md, isFocused, ...props }: ButtonProps) {
  const c = useColors();
  const color = isFocused ? c.label : c.secondaryLabel;
  return (
    <Pressable {...props} accessibilityRole="tab" aria-selected={!!isFocused} accessibilityLabel={label}
      style={{ flexGrow: 1, maxWidth: 120, minWidth: 46, minHeight: 56, alignItems: "center", justifyContent: "center", gap: 3 }}>
      {/* the icon keeps its box while its font loads, so the label never moves or overlaps it */}
      <View style={{ width: 52, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", overflow: "hidden", backgroundColor: isFocused ? c.tint : "transparent" }}>
        <Icon sf="" md={md} size={22} color={isFocused ? c.onTint : c.secondaryLabel} />
      </View>
      <Text numberOfLines={1} style={{ fontSize: 14, lineHeight: 18, fontFamily: isFocused ? font.bold : font.medium, color }}>{label}</Text>
    </Pressable>
  );
}

export default function AppTabs() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Tabs style={{ flex: 1 }}>
      <TabSlot style={{ flex: 1 }} />
      {/* directly under Tabs: a wrapper around the list hides the tabs from the router, and then nothing opens */}
      <TabList style={{ backgroundColor: c.bar, borderTopWidth: 1, borderTopColor: c.separator, flexDirection: "row", justifyContent: "center", gap: 4, paddingTop: 6, paddingBottom: 6 + insets.bottom, paddingHorizontal: 8 }}>
        {tabs.map(t => (
          <TabTrigger key={t.name} name={t.name} href={t.href} resetOnFocus asChild>
            <TabButton label={t.label} md={t.md} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

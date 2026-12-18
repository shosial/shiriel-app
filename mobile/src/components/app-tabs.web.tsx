// The tab bar on the web: a floating white bar with soft corners (17.12.2026); the open tab sits on a tint pill.
import { Tabs, TabList, TabTrigger, TabSlot, type TabTriggerSlotProps } from "expo-router/ui";
import { Pressable, Text, View } from "react-native";
import { Icon } from "./icon";
import { useColors } from "@/theme/colors";
import { font } from "@/theme/type";

const tabs = [
  { name: "(home)", href: "/", label: "בית", md: "home" },
  { name: "(library)", href: "/library", label: "ספרייה", md: "local_library" },
  { name: "(learn)", href: "/learn", label: "המסלול שלי", md: "route" },
  { name: "(assistant)", href: "/ask", label: "העוזר", md: "forum" },
  { name: "(business)", href: "/business", label: "העסק שלי", md: "work" },
] as const;

type ButtonProps = Omit<TabTriggerSlotProps, "ref"> & { label: string; md: string };
function TabButton({ label, md, isFocused, ...props }: ButtonProps) {
  const c = useColors();
  const color = isFocused ? c.onTint : c.secondaryLabel;
  return (
    <Pressable {...props} accessibilityLabel={label} style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 4 }}>
      <View style={{ alignItems: "center", justifyContent: "center", gap: 1, borderRadius: 16, paddingVertical: 5, paddingHorizontal: 10, minWidth: 58, backgroundColor: isFocused ? c.tint : "transparent" }}>
        <Icon sf="" md={md} size={23} color={color} weight={isFocused ? "semibold" as any : undefined} />
        <Text numberOfLines={1} style={{ fontSize: 10, fontFamily: isFocused ? font.bold : font.medium, color }}>{label}</Text>
      </View>
    </Pressable>
  );
}

export default function AppTabs() {
  const c = useColors();
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      <TabList style={{
        position: "absolute", bottom: 12, left: 12, right: 12, maxWidth: 560, marginHorizontal: "auto", height: 64, paddingHorizontal: 6,
        flexDirection: "row", alignItems: "center", backgroundColor: c.bar, borderRadius: 24,
        borderWidth: 1, borderColor: c.separator,
        boxShadow: "0px 8px 28px rgba(60,20,35,0.12)",
        backdropFilter: "saturate(180%) blur(20px)",
      } as any}>
        {tabs.map(t => (
          <TabTrigger key={t.name} name={t.name} href={t.href} asChild>
            <TabButton label={t.label} md={t.md} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

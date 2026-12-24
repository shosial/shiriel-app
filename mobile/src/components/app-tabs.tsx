// Native tab bar (UITabBar on iPhone, Material bar on Android) with SF Symbols / Material icons. The tabs are in tabs.ts.
import { NativeTabs } from "expo-router/native-tabs";
import { useColors } from "@/theme/colors";
import { tabs } from "./tabs";

export default function AppTabs() {
  const c = useColors();
  return (
    <NativeTabs tintColor={c.tint}>
      {tabs.map(t => (
        <NativeTabs.Trigger key={t.name} name={t.name}>
          <NativeTabs.Trigger.Icon sf={t.sf} md={t.md} />
          <NativeTabs.Trigger.Label>{t.label}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}

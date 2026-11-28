// One palette for the whole app: "warm and soft" (chosen 28.11.2026).
// Warm paper background, warm ink text, and one warm accent (terracotta) used sparingly:
// the day's task, progress and small icon chips. Same values on iPhone, Android and the web,
// so the brand looks the same everywhere. Light and dark mode both follow the system setting.
import { useColorScheme } from "react-native";

const light = {
  label: "#211c17",
  secondaryLabel: "rgba(33,28,23,0.62)",
  tertiaryLabel: "rgba(33,28,23,0.32)",
  separator: "rgba(33,28,23,0.10)",
  groupedBackground: "#f5f1eb",
  cell: "#fffdfa",
  fill: "rgba(33,28,23,0.06)",
  tint: "#211c17",
  onTint: "#fffdfa",
  accent: "#b9532e",
  accentSoft: "#f4e4d8",
  onAccentSoft: "#8a3a1d",
  green: "#4c7a55",
  orange: "#c0822a",
  red: "#b3412f",
  blue: "#3d6a88",
  bar: "rgba(245,241,235,0.88)",
};

const dark: typeof light = {
  label: "#f3ece3",
  secondaryLabel: "rgba(243,236,227,0.62)",
  tertiaryLabel: "rgba(243,236,227,0.30)",
  separator: "rgba(243,236,227,0.10)",
  groupedBackground: "#16130f",
  cell: "#211d19",
  fill: "rgba(243,236,227,0.08)",
  tint: "#f3ece3",
  onTint: "#16130f",
  accent: "#e07b55",
  accentSoft: "rgba(224,123,85,0.16)",
  onAccentSoft: "#f0a586",
  green: "#7fb08a",
  orange: "#e0a650",
  red: "#e0705c",
  blue: "#7fa9c6",
  bar: "rgba(22,19,15,0.88)",
};

export type Palette = typeof light;

export function useColors(): Palette {
  return useColorScheme() === "dark" ? dark : light;
}

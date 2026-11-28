// One palette for the whole app: "warm and soft" (Shiriel's choice, 28.11.2026). Warm paper background,
// warm ink text, cream surfaces, and one terracotta accent used sparingly (the next step, progress, a few highlights).
// The soft area tones (blush, sage, lavender, sand) are kept for small marks only, never big blocks.
// Every color has a light and a dark version; the app follows the phone setting.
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
  onAccent: "#fffdfa",
  green: "#4c7a55",
  orange: "#c0822a",
  red: "#b3412f",
  blue: "#3d6a88",
  bar: "rgba(245,241,235,0.92)",
  shadow: "0 1px 2px rgba(60,40,20,0.06)",
  blush: "#f4e4d8", blushInk: "#8a3a1d",
  sage: "#e3e9df", sageInk: "#4c7a52",
  lavender: "#e3e7ea", lavenderInk: "#4f6577",
  sand: "#f1e6d3", sandInk: "#8a672a",
  hero: "#f4e4d8", onHero: "#211c17",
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
  onAccent: "#16130f",
  green: "#7fb08a",
  orange: "#e0a650",
  red: "#e0705c",
  blue: "#7fa9c6",
  bar: "rgba(22,19,15,0.92)",
  shadow: "none",
  blush: "#3a2820", blushInk: "#f0a586",
  sage: "#232b24", sageInk: "#93c29a",
  lavender: "#232a30", lavenderInk: "#9fb6c8",
  sand: "#30291e", sandInk: "#dcbd7c",
  hero: "#3a2820", onHero: "#f3ece3",
};

export type Palette = Record<keyof typeof light, any>;
export type Tone = "blush" | "sage" | "lavender" | "sand";

export function useColors(): Palette {
  return useColorScheme() === "dark" ? dark : light;
}

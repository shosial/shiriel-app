// One palette for the whole app: "warm and soft" (Shiriel's choice, 28.11.2026), made airy in style 2
// (14.12.2026): a light warm background, white cards, the next step on a soft terracotta card with a dark button,
// and one terracotta accent used only for progress (the current stage, today, the next milestone).
// The soft area tones (blush, sage, lavender, sand) are kept for small marks only, never big blocks.
// Every color has a light and a dark version; the app follows the phone setting.
// 17.12.2026: a second look, "berry" (wine and rose), the direction Shiriel asked for from a reference she sent.
// It is the default now; the warm look stays one switch away (Settings > המראה, theme/look.ts).
import { useColorScheme } from "react-native";
import { useLook } from "./look";

const light = {
  label: "#2a241f",
  secondaryLabel: "rgba(42,36,31,0.6)",
  tertiaryLabel: "rgba(42,36,31,0.32)",
  separator: "rgba(42,36,31,0.09)",
  groupedBackground: "#faf7f2",
  cell: "#ffffff",
  fill: "rgba(29,24,20,0.06)",
  tint: "#2a241f",
  onTint: "#fffdfa",
  accent: "#b9532e",
  onAccent: "#fffdfa",
  green: "#4c7a55",
  orange: "#c0822a",
  red: "#b3412f",
  blue: "#3d6a88",
  bar: "rgba(250,247,242,0.94)",
  shadow: "none",
  blush: "#f4e4d8", blushInk: "#8a3a1d",
  sage: "#e3e9df", sageInk: "#4c7a52",
  lavender: "#e3e7ea", lavenderInk: "#4f6577",
  sand: "#f1e6d3", sandInk: "#8a672a",
  hero: "#f1e3d6", onHero: "#2a241f", heroSub: "rgba(42,36,31,0.62)",
  // a soft terracotta surface for quieter highlights (the studio's cards and bubbles)
  soft: "#f4e4d8", onSoft: "#2a241f",
  // the seal of a milestone that was reached
  seal: "#2a241f", onSeal: "#faf7f2",
  // the hero card's soft two-tone fill (berry only) and the cards' soft shadow (berry only)
  heroImage: null as string | null,
  cardShadow: null as string | null,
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
  hero: "#3a2820", onHero: "#f3ece3", heroSub: "rgba(243,236,227,0.62)",
  soft: "#3a2820", onSoft: "#f3ece3",
  seal: "#f1e9dc", onSeal: "#16130f",
  heroImage: null,
  cardShadow: null,
};

// "berry": a pale rose background, white cards with a soft shadow, deep wine for the hero card,
// the active tab and progress. Wine leans red, not purple. One accent; the area tones turn rose.
const berryLight: typeof light = {
  label: "#2b1520",
  secondaryLabel: "rgba(43,21,32,0.6)",
  tertiaryLabel: "rgba(43,21,32,0.3)",
  separator: "rgba(122,24,64,0.09)",
  groupedBackground: "#fbf4f6",
  cell: "#ffffff",
  fill: "rgba(122,24,64,0.07)",
  tint: "#7a1840",
  onTint: "#ffffff",
  accent: "#9c1f52",
  onAccent: "#ffffff",
  green: "#3f7a52",
  orange: "#b9741f",
  red: "#b3263a",
  blue: "#3d6a88",
  bar: "rgba(255,255,255,0.96)",
  shadow: "none",
  blush: "#f8e4eb", blushInk: "#8a1d47",
  sage: "#e6efe6", sageInk: "#3f7a52",
  lavender: "#f1e6ec", lavenderInk: "#6e3552",
  sand: "#f6ebe1", sandInk: "#8a5a2a",
  hero: "#7a1840", onHero: "#ffffff", heroSub: "rgba(255,255,255,0.74)",
  soft: "#f8e4eb", onSoft: "#2b1520",
  seal: "#7a1840", onSeal: "#ffffff",
  heroImage: "linear-gradient(135deg, #a32a5e 0%, #7a1840 55%, #5c0f2f 100%)",
  cardShadow: "0px 6px 18px rgba(122,24,64,0.07)",
};

const berryDark: typeof light = {
  label: "#f7e9ee",
  secondaryLabel: "rgba(247,233,238,0.64)",
  tertiaryLabel: "rgba(247,233,238,0.32)",
  separator: "rgba(247,233,238,0.10)",
  groupedBackground: "#160b10",
  cell: "#22131a",
  fill: "rgba(247,233,238,0.08)",
  tint: "#f08bb2",
  onTint: "#160b10",
  accent: "#e8709f",
  onAccent: "#160b10",
  green: "#7fb08a",
  orange: "#e0a650",
  red: "#ef6f7f",
  blue: "#7fa9c6",
  bar: "rgba(22,11,16,0.94)",
  shadow: "none",
  blush: "#3a1a27", blushInk: "#f3a2c0",
  sage: "#1f2a22", sageInk: "#93c29a",
  lavender: "#2e1a24", lavenderInk: "#e0b0c6",
  sand: "#30241c", sandInk: "#dcb47c",
  hero: "#6b1538", onHero: "#ffffff", heroSub: "rgba(255,255,255,0.72)",
  soft: "#3a1a27", onSoft: "#f7e9ee",
  seal: "#f08bb2", onSeal: "#160b10",
  heroImage: "linear-gradient(135deg, #8c2453 0%, #6b1538 60%, #4a0c27 100%)",
  cardShadow: null,
};

export type Palette = Record<keyof typeof light, any>;
export type Tone = "blush" | "sage" | "lavender" | "sand";

export function useColors(): Palette {
  const scheme = useColorScheme();
  const look = useLook();
  if (look === "berry") return scheme === "dark" ? berryDark : berryLight;
  return scheme === "dark" ? dark : light;
}

// The hero card's fill: the soft wine two-tone in the berry look, the plain hero color otherwise.
export function heroFill(c: Palette): any {
  if (!c.heroImage) return { backgroundColor: c.hero };
  // react-native-web passes plain CSS through; iPhone/Android read the experimental key
  return process.env.EXPO_OS === "web"
    ? { backgroundColor: c.hero, backgroundImage: c.heroImage }
    : { backgroundColor: c.hero, experimental_backgroundImage: c.heroImage };
}

// White cards float on a soft shadow in the berry look (instead of the faint outline of the warm look).
export function lift(c: Palette): any {
  return c.cardShadow ? { boxShadow: c.cardShadow, borderColor: "transparent" } : {};
}

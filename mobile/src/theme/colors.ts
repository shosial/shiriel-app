// One palette for the whole app: "warm and soft" (Shiriel's choice, 28.11.2026), made airy in style 2
// (14.12.2026): a light warm background, white cards, the next step on a soft terracotta card with a dark button,
// and one terracotta accent used only for progress (the current stage, today, the next milestone).
// The soft area tones (blush, sage, lavender, sand) are kept for small marks only, never big blocks.
// Every color has a light and a dark version; the app follows the phone setting.
// 17.12.2026: a second look from a reference Shiriel sent (soft shadows, a dark hero card, a floating tab bar),
// in the brand's black and cream ("ink", 18.12). It is the default; the warm look stays in Settings > המראה.
// 24.12.2026: the greys used for text are darker, so every text color passes 4.5:1 (test/contrast.test.js).
// 24.12.2026: one accent in the ink look, dark gold (Shiriel's ask, which she approved), and only for progress, something
// achieved and the one important button (cta). Never for plain text, links or decoration. heroAccent is the same accent on
// the hero card.
import { useColorScheme } from "react-native";
import { useAccent, useLook, type Accent } from "./look";

const light = {
  label: "#2a241f",
  secondaryLabel: "rgba(42,36,31,0.78)",
  tertiaryLabel: "rgba(42,36,31,0.66)",
  separator: "rgba(42,36,31,0.13)",
  groupedBackground: "#faf7f2",
  cell: "#ffffff",
  fill: "rgba(29,24,20,0.06)",
  tint: "#2a241f",
  onTint: "#fffdfa",
  accent: "#a8471f",
  onAccent: "#fffdfa",
  heroAccent: "#a8471f",
  cta: "#2a241f", onCta: "#fffdfa",
  green: "#3f6b48",
  orange: "#8a5a12",
  red: "#b3412f",
  blue: "#3d6a88",
  bar: "rgba(250,247,242,0.94)",
  shadow: "none",
  blush: "#f4e4d8", blushInk: "#8a3a1d",
  sage: "#e3e9df", sageInk: "#3c6642",
  lavender: "#e3e7ea", lavenderInk: "#4f6577",
  sand: "#f1e6d3", sandInk: "#8a672a",
  hero: "#f1e3d6", onHero: "#2a241f", heroSub: "rgba(42,36,31,0.78)",
  // a soft terracotta surface for quieter highlights (the studio's cards and bubbles)
  soft: "#f4e4d8", onSoft: "#2a241f",
  // the seal of a milestone that was reached
  seal: "#2a241f", onSeal: "#faf7f2",
  // the hero card's soft two-tone fill (ink only) and the cards' soft shadow (ink only)
  heroImage: null as string | null,
  cardShadow: null as string | null,
  // the corners of the one important button (a full pill in the night look)
  ctaRadius: 14,
};

const dark: typeof light = {
  label: "#f3ece3",
  secondaryLabel: "rgba(243,236,227,0.78)",
  tertiaryLabel: "rgba(243,236,227,0.60)",
  separator: "rgba(243,236,227,0.10)",
  groupedBackground: "#16130f",
  cell: "#211d19",
  fill: "rgba(243,236,227,0.08)",
  tint: "#f3ece3",
  onTint: "#16130f",
  accent: "#e07b55",
  onAccent: "#16130f",
  heroAccent: "#e07b55",
  cta: "#f3ece3", onCta: "#16130f",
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
  hero: "#3a2820", onHero: "#f3ece3", heroSub: "rgba(243,236,227,0.80)",
  soft: "#3a2820", onSoft: "#f3ece3",
  seal: "#f1e9dc", onSeal: "#16130f",
  heroImage: null,
  cardShadow: null,
  ctaRadius: 14,
};

// "ink" (black and cream, the brand's own colors): a cream background, white cards on a soft shadow, a black hero
// card with a soft charcoal two-tone fill and cream text, black for the active tab, dark gold for progress. No pink, no purple.
// 18.12.2026: replaced the wine-and-rose colors of 17.12 at Shiriel's ask; the layout stayed.
const inkLight: typeof light = {
  label: "#161412",
  secondaryLabel: "rgba(22,20,18,0.76)",
  tertiaryLabel: "rgba(22,20,18,0.64)",
  separator: "rgba(22,20,18,0.12)",
  groupedBackground: "#f6f1e9",
  cell: "#ffffff",
  fill: "rgba(22,20,18,0.06)",
  tint: "#161412",
  onTint: "#f6f1e9",
  accent: "#8a6414",
  onAccent: "#fffdf8",
  heroAccent: "#cfa955",
  cta: "#cfa955", onCta: "#161412",
  green: "#3f6b48",
  orange: "#8a5a12",
  red: "#b3412f",
  blue: "#3d6a88",
  bar: "rgba(255,255,255,0.96)",
  shadow: "none",
  blush: "#efe6d8", blushInk: "#3b3127",
  sage: "#e6ebe2", sageInk: "#3c6642",
  lavender: "#ebe7e1", lavenderInk: "#4d463e",
  sand: "#f1e6d3", sandInk: "#7a5a24",
  hero: "#161412", onHero: "#f6f1e9", heroSub: "rgba(246,241,233,0.82)",
  soft: "#efe6d8", onSoft: "#161412",
  seal: "#161412", onSeal: "#f6f1e9",
  heroImage: "linear-gradient(135deg, #34302b 0%, #1b1916 55%, #0e0d0c 100%)",
  cardShadow: "0px 6px 18px rgba(22,20,18,0.06)",
  ctaRadius: 14,
};

const inkDark: typeof light = {
  label: "#f4ede2",
  secondaryLabel: "rgba(244,237,226,0.78)",
  tertiaryLabel: "rgba(244,237,226,0.60)",
  separator: "rgba(244,237,226,0.10)",
  groupedBackground: "#12110f",
  cell: "#1e1c19",
  fill: "rgba(244,237,226,0.08)",
  tint: "#f4ede2",
  onTint: "#12110f",
  accent: "#cfa955",
  onAccent: "#161412",
  heroAccent: "#7f5a0e",
  cta: "#7f5a0e", onCta: "#fffdf8",
  green: "#7fb08a",
  orange: "#e0a650",
  red: "#e0705c",
  blue: "#7fa9c6",
  bar: "rgba(18,17,15,0.94)",
  shadow: "none",
  blush: "#2e2a24", blushInk: "#efe2cc",
  sage: "#232b24", sageInk: "#93c29a",
  lavender: "#2a2723", lavenderInk: "#d8cfc2",
  sand: "#30291e", sandInk: "#dcbd7c",
  hero: "#f4ede2", onHero: "#12110f", heroSub: "rgba(18,17,15,0.76)",
  soft: "#2e2a24", onSoft: "#f4ede2",
  seal: "#f4ede2", onSeal: "#12110f",
  heroImage: "linear-gradient(135deg, #fbf6ee 0%, #efe5d6 100%)",
  cardShadow: null,
  ctaRadius: 14,
};

// "night" (28.12.2026, a trial from a reel Shiriel sent): black does 60%, white 30%, and one bright color the last 10%, only on
// the button, on progress and on something achieved. Always dark, also when the phone is in light mode.
export const nightAccents: Record<Accent, string> = { lime: "#c6f432", gold: "#f4c95d", goldCard: "#f4c95d" };
const nightBase: typeof light = {
  label: "#ffffff",
  secondaryLabel: "rgba(255,255,255,0.70)",
  tertiaryLabel: "rgba(255,255,255,0.56)",
  separator: "rgba(255,255,255,0.10)",
  groupedBackground: "#0b0b0c",
  cell: "#161618",
  fill: "rgba(255,255,255,0.08)",
  tint: "#ffffff",
  onTint: "#0b0b0c",
  accent: "#c6f432",
  onAccent: "#0b0b0c",
  heroAccent: "#c6f432",
  cta: "#c6f432", onCta: "#0b0b0c",
  green: "#7fc48f",
  orange: "#e9b04f",
  red: "#ff7d6b",
  blue: "#8db4e2",
  bar: "rgba(11,11,12,0.96)",
  shadow: "none",
  blush: "#222225", blushInk: "#ffffff",
  sage: "#1f2521", sageInk: "#a5d3ae",
  lavender: "#202227", lavenderInk: "#c3cbd6",
  sand: "#26241f", sandInk: "#e3d3ab",
  hero: "#1c1c1f", onHero: "#ffffff", heroSub: "rgba(255,255,255,0.72)",
  soft: "#222225", onSoft: "#ffffff",
  seal: "#ffffff", onSeal: "#0b0b0c",
  heroImage: null,
  cardShadow: null,
  ctaRadius: 999,
};
const paint = (a: string): typeof light => ({ ...nightBase, accent: a, heroAccent: a, cta: a });
const night: Record<Accent, typeof light> = {
  lime: paint(nightAccents.lime),
  gold: paint(nightAccents.gold),
  goldCard: paint(nightAccents.goldCard),
};

export type Palette = Record<keyof typeof light, any>;
export type Tone = "blush" | "sage" | "lavender" | "sand";

export function useColors(): Palette {
  const scheme = useColorScheme();
  const look = useLook();
  const accent = useAccent();
  if (look === "night") return night[accent];
  if (look === "ink") return scheme === "dark" ? inkDark : inkLight;
  return scheme === "dark" ? dark : light;
}

// The colors of today's card on home. In "goldCard" the card itself is gold with a black button on it (only this one card, so the
// gold stands out by its size); everywhere else it is the regular palette.
export function useTodayColors(): Palette {
  const c = useColors();
  const accent = useAccent();
  const look = useLook();
  const gold = look === "night" && accent === "goldCard";
  return gold ? { ...c, hero: c.accent, onHero: "#0b0b0c", heroSub: "rgba(11,11,12,0.74)", heroAccent: "#0b0b0c", cta: "#0b0b0c", onCta: "#ffffff" } : c;
}

// Whether the screen is dark now: the phone's setting, and always in the night look.
export function useDark(): boolean {
  const scheme = useColorScheme();
  return useLook() === "night" || scheme === "dark";
}

// The hero card's fill: the soft two-tone in the ink look, the plain hero color otherwise.
export function heroFill(c: Palette): any {
  if (!c.heroImage) return { backgroundColor: c.hero };
  // react-native-web passes plain CSS through; iPhone/Android read the experimental key
  return process.env.EXPO_OS === "web"
    ? { backgroundColor: c.hero, backgroundImage: c.heroImage }
    : { backgroundColor: c.hero, experimental_backgroundImage: c.heroImage };
}

// White cards float on a soft shadow in the ink look (instead of the faint outline of the warm look).
export function lift(c: Palette): any {
  return c.cardShadow ? { boxShadow: c.cardShadow, borderColor: "transparent" } : {};
}

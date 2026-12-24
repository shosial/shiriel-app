// Type. 14.12.2026 Shiriel chose style 2 "airy and soft": one Hebrew sans, Assistant, for everything
// (headlines extra bold, text regular), Poppins only for small Latin labels and times.
// Sizes follow Apple's text styles, with the small ones a step larger (24.12.2026: nothing under 14, Latin label 13). The files are in assets/fonts and load in app/_layout.tsx.
export const font = {
  regular: "Assistant-400",
  medium: "Assistant-600",
  bold: "Assistant-700",
  black: "Assistant-800",
  // headlines
  display: "Assistant-800",
  displayBold: "Assistant-800",
  num: "Poppins-400",
  // big numerals (streak, income, 01-05)
  numLight: "Assistant-700",
  numMedium: "Poppins-500",
} as const;

export const fontFiles = {
  "Assistant-300": require("../../assets/fonts/Assistant_300.ttf"),
  "Assistant-400": require("../../assets/fonts/Assistant_400.ttf"),
  "Assistant-600": require("../../assets/fonts/Assistant_600.ttf"),
  "Assistant-700": require("../../assets/fonts/Assistant_700.ttf"),
  "Assistant-800": require("../../assets/fonts/Assistant_800.ttf"),
  "Poppins-300": require("../../assets/fonts/Poppins_300Light.ttf"),
  "Poppins-400": require("../../assets/fonts/Poppins_400Regular.ttf"),
  "Poppins-500": require("../../assets/fonts/Poppins_500Medium.ttf"),
};

export const type = {
  largeTitle: { fontSize: 32, lineHeight: 38, fontFamily: font.display, letterSpacing: -0.3 },
  title2: { fontSize: 24, lineHeight: 30, fontFamily: font.display },
  title3: { fontSize: 21, lineHeight: 27, fontFamily: font.display },
  // a section heading inside a screen
  section: { fontSize: 19, lineHeight: 24, fontFamily: font.display },
  headline: { fontSize: 17, lineHeight: 23, fontFamily: font.bold },
  body: { fontSize: 17, lineHeight: 23, fontFamily: font.regular },
  callout: { fontSize: 16, lineHeight: 22, fontFamily: font.regular },
  subhead: { fontSize: 16, lineHeight: 22, fontFamily: font.regular },
  footnote: { fontSize: 15, lineHeight: 20, fontFamily: font.regular },
  caption: { fontSize: 14, lineHeight: 18, fontFamily: font.regular },
  // small Latin label, spaced like the logo's "BUSINESS STRATEGY & MARKETING"
  eyebrow: { fontSize: 13, lineHeight: 17, fontFamily: font.numMedium, letterSpacing: 2 },
} as const;

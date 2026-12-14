// Type. Direction B "magazine" (14.12.2026): headlines and big numbers in a Hebrew serif
// (Frank Ruhl Libre), like a premium print magazine; everything you read and tap in Heebo;
// Poppins for small Latin labels and times. Sizes follow Apple's text styles.
// The design direction lives in this file and in colors.ts only: to go back to Heebo-only headlines
// (direction A), point `display` and `numLight` back at Heebo-800 and Poppins-300.
// The font files are in assets/fonts and load in app/_layout.tsx.
export const font = {
  regular: "Heebo-400",
  medium: "Heebo-500",
  bold: "Heebo-700",
  black: "Heebo-800",
  // headlines: the serif, medium weight
  display: "Frank-500",
  displayBold: "Frank-700",
  num: "Poppins-400",
  // big light numerals (streak, income, 01-05): the serif, light
  numLight: "Frank-300",
  numMedium: "Poppins-500",
} as const;

export const fontFiles = {
  "Heebo-400": require("../../assets/fonts/Heebo_400Regular.ttf"),
  "Heebo-500": require("../../assets/fonts/Heebo_500Medium.ttf"),
  "Heebo-700": require("../../assets/fonts/Heebo_700Bold.ttf"),
  "Heebo-800": require("../../assets/fonts/Heebo_800ExtraBold.ttf"),
  "Frank-300": require("../../assets/fonts/FrankRuhlLibre_300Light.ttf"),
  "Frank-500": require("../../assets/fonts/FrankRuhlLibre_500Medium.ttf"),
  "Frank-700": require("../../assets/fonts/FrankRuhlLibre_700Bold.ttf"),
  "Poppins-300": require("../../assets/fonts/Poppins_300Light.ttf"),
  "Poppins-400": require("../../assets/fonts/Poppins_400Regular.ttf"),
  "Poppins-500": require("../../assets/fonts/Poppins_500Medium.ttf"),
};

export const type = {
  largeTitle: { fontSize: 36, lineHeight: 42, fontFamily: font.display, letterSpacing: -0.3 },
  title2: { fontSize: 24, lineHeight: 30, fontFamily: font.display },
  title3: { fontSize: 21, lineHeight: 27, fontFamily: font.display },
  // a section heading inside a screen
  section: { fontSize: 21, lineHeight: 26, fontFamily: font.display },
  headline: { fontSize: 17, lineHeight: 23, fontFamily: font.bold },
  body: { fontSize: 17, lineHeight: 23, fontFamily: font.regular },
  callout: { fontSize: 16, lineHeight: 22, fontFamily: font.regular },
  subhead: { fontSize: 15, lineHeight: 20, fontFamily: font.regular },
  footnote: { fontSize: 13, lineHeight: 18, fontFamily: font.regular },
  caption: { fontSize: 12, lineHeight: 16, fontFamily: font.regular },
  // small Latin label, spaced like the logo's "BUSINESS STRATEGY & MARKETING"
  eyebrow: { fontSize: 11, lineHeight: 14, fontFamily: font.numMedium, letterSpacing: 2 },
} as const;

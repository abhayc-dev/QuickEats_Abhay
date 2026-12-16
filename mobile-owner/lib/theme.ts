import type { TextStyle, ViewStyle } from "react-native";

// Existing keys keep their names and meaning (dozens of screens already
// reference colors.muted / colors.border / etc.) — values are refined for a
// warmer, less flat palette, and new tokens (surface, *Light tints) are
// additive so nothing already using this file breaks.
export const colors = {
  primary: "#FF4C29",
  primaryDark: "#E0421F",
  primaryLight: "#FFF0EA",
  bg: "#FAF8F6",
  card: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceMuted: "#F4F1ED",
  text: "#171412",
  muted: "#6F6A65",
  border: "#EDE8E2",
  success: "#1F9D55",
  successLight: "#EAF8EE",
  danger: "#D93025",
  dangerLight: "#FDEDEC",
  warning: "#B7791F",
  warningLight: "#FBF3E6",
};

// A small type scale instead of ad-hoc fontSize/fontWeight pairs scattered
// per screen — spread one of these into a Text style, e.g.
// style={[typography.h2, { color: colors.text }]}.
export const typography: Record<string, TextStyle> = {
  display: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  h1: { fontSize: 22, fontWeight: "800", letterSpacing: -0.3 },
  h2: { fontSize: 17, fontWeight: "700" },
  h3: { fontSize: 15, fontWeight: "700" },
  body: { fontSize: 14, fontWeight: "500" },
  bodySm: { fontSize: 13, fontWeight: "500" },
  caption: { fontSize: 12, fontWeight: "600" },
  label: { fontSize: 11, fontWeight: "700", letterSpacing: 0.6 },
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 };

export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 };

// Soft, layered shadows (iOS shadow* props + Android elevation together) —
// used in place of hard 1px borders on cards for a less flat, more premium
// feel. Spread directly into a style: style={[styles.card, shadow.md]}.
export const shadow: Record<string, ViewStyle> = {
  sm: {
    shadowColor: "#120D08",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: "#120D08",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  lg: {
    shadowColor: "#120D08",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
};

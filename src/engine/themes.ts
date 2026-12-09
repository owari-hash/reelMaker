import type { ThemeName, ThemeOverrides, TransitionName } from "./types";

export const FONTS = {
  montserrat: "'Montserrat', 'Segoe UI', sans-serif",
  oswald: "'Oswald', 'Arial Narrow', sans-serif",
  rubik: "'Rubik', 'Segoe UI', sans-serif",
  inter: "'Inter', 'Segoe UI', sans-serif",
  serif: "'Lora', Georgia, serif",
  mono: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
} as const;

export type BackgroundKind =
  | "aurora"
  | "blocks"
  | "paper"
  | "mesh"
  | "sunset"
  | "scanlines";

export type TextMotion = "pop" | "rise" | "slam" | "type";

/**
 * Composition system. This, not colour, is what makes designs look different:
 * where the title sits, how the illustration is framed, how captions look.
 */
export type LayoutKind = "stage" | "poster" | "editorial" | "glass" | "sticker" | "window";

export interface Theme {
  name: ThemeName;
  layout: LayoutKind;
  dark: boolean;
  bg: string;
  bg2: string;
  surface: string;
  surfaceBorder: string;
  primary: string;
  accent: string;
  /** Text drawn on top of `primary` fills. */
  onPrimary: string;
  text: string;
  muted: string;
  display: string;
  body: string;
  mono: string;
  displayWeight: number;
  uppercase: boolean;
  letterSpacing: string;
  lineHeight: number;
  /**
   * Average advance width of a display glyph, in em, at displayWeight and with
   * the theme's casing. Used by fitText to choose a size that never overflows.
   */
  charWidth: number;
  background: BackgroundKind;
  /** How *accent* words are styled. */
  highlight: "color" | "box" | "underline" | "glow";
  textMotion: TextMotion;
  radius: number;
  /** Transitions cycled through when a scene says "auto". */
  transitions: TransitionName[];
  grain: number;
  glow: boolean;
}

const electric: Theme = {
  name: "electric",
  layout: "stage",
  dark: true,
  bg: "#03100a",
  bg2: "#0a2a1b",
  surface: "rgba(10, 36, 24, 0.72)",
  surfaceBorder: "rgba(74, 222, 128, 0.28)",
  primary: "#22e58b",
  accent: "#b6ff3b",
  onPrimary: "#02140b",
  text: "#f2fff8",
  muted: "#8fb8a3",
  display: FONTS.montserrat,
  body: FONTS.inter,
  mono: FONTS.mono,
  displayWeight: 900,
  uppercase: true,
  letterSpacing: "-0.02em",
  lineHeight: 1.02,
  charWidth: 0.8,
  background: "aurora",
  highlight: "glow",
  textMotion: "pop",
  radius: 34,
  transitions: ["burst", "zoom", "whip", "push"],
  grain: 0.06,
  glow: true,
};

const bold: Theme = {
  name: "bold",
  layout: "poster",
  dark: true,
  bg: "#0f5132",
  bg2: "#0a3a24",
  surface: "#0a3a24",
  surfaceBorder: "rgba(217, 255, 102, 0.0)",
  primary: "#d9ff66",
  accent: "#d9ff66",
  onPrimary: "#0a2a1a",
  text: "#ffffff",
  muted: "#b9e3cb",
  display: FONTS.oswald,
  body: FONTS.inter,
  mono: FONTS.mono,
  displayWeight: 700,
  uppercase: true,
  letterSpacing: "-0.005em",
  lineHeight: 0.98,
  charWidth: 0.6,
  background: "blocks",
  highlight: "box",
  textMotion: "slam",
  radius: 0,
  transitions: ["wipe", "burst", "slide-left", "clock"],
  grain: 0.05,
  glow: false,
};

const clean: Theme = {
  name: "clean",
  layout: "editorial",
  dark: false,
  bg: "#f5f7f4",
  bg2: "#e4efe8",
  surface: "#ffffff",
  surfaceBorder: "rgba(15, 50, 32, 0.08)",
  primary: "#15803d",
  accent: "#16a34a",
  onPrimary: "#ffffff",
  text: "#0b1f14",
  muted: "#5b7365",
  display: FONTS.serif,
  body: FONTS.inter,
  mono: FONTS.mono,
  displayWeight: 600,
  uppercase: false,
  letterSpacing: "-0.02em",
  lineHeight: 1.08,
  charWidth: 0.56,
  background: "paper",
  highlight: "underline",
  textMotion: "rise",
  radius: 40,
  transitions: ["slide-up", "burst", "slide-left", "iris"],
  grain: 0.025,
  glow: false,
};

const midnight: Theme = {
  name: "midnight",
  layout: "glass",
  dark: true,
  bg: "#07061a",
  bg2: "#1a1145",
  surface: "rgba(28, 22, 74, 0.62)",
  surfaceBorder: "rgba(167, 139, 250, 0.3)",
  primary: "#8b5cf6",
  accent: "#22d3ee",
  onPrimary: "#ffffff",
  text: "#f5f3ff",
  muted: "#a5a3c9",
  display: FONTS.rubik,
  body: FONTS.inter,
  mono: FONTS.mono,
  displayWeight: 800,
  uppercase: false,
  letterSpacing: "-0.03em",
  lineHeight: 1.02,
  charWidth: 0.6,
  background: "mesh",
  highlight: "color",
  textMotion: "rise",
  radius: 36,
  transitions: ["zoom", "burst", "flip", "iris"],
  grain: 0.05,
  glow: true,
};

const sunset: Theme = {
  name: "sunset",
  layout: "sticker",
  dark: true,
  bg: "#ff5a36",
  bg2: "#c2187a",
  surface: "rgba(255, 255, 255, 0.14)",
  surfaceBorder: "rgba(255, 255, 255, 0.32)",
  primary: "#ffffff",
  accent: "#ffe14d",
  onPrimary: "#c2187a",
  text: "#ffffff",
  muted: "rgba(255, 255, 255, 0.82)",
  display: FONTS.montserrat,
  body: FONTS.inter,
  mono: FONTS.mono,
  displayWeight: 900,
  uppercase: false,
  letterSpacing: "-0.035em",
  lineHeight: 1.0,
  charWidth: 0.72,
  background: "sunset",
  highlight: "box",
  textMotion: "pop",
  radius: 44,
  transitions: ["whip", "burst", "zoom", "slide-right"],
  grain: 0.06,
  glow: false,
};

const terminal: Theme = {
  name: "terminal",
  layout: "window",
  dark: true,
  bg: "#020604",
  bg2: "#06140c",
  surface: "rgba(6, 22, 13, 0.9)",
  surfaceBorder: "rgba(57, 255, 136, 0.35)",
  primary: "#39ff88",
  accent: "#ffd24a",
  onPrimary: "#02140a",
  text: "#d7ffe6",
  muted: "#5fa57d",
  display: FONTS.mono,
  body: FONTS.mono,
  mono: FONTS.mono,
  displayWeight: 800,
  uppercase: false,
  letterSpacing: "-0.04em",
  lineHeight: 1.06,
  charWidth: 0.58,
  background: "scanlines",
  highlight: "box",
  textMotion: "type",
  radius: 10,
  transitions: ["push", "wipe", "burst", "slide-up"],
  grain: 0.08,
  glow: true,
};

export const THEMES: Record<ThemeName, Theme> = {
  electric,
  bold,
  clean,
  midnight,
  sunset,
  terminal,
};

export const resolveTheme = (
  name: ThemeName | undefined,
  overrides: ThemeOverrides | undefined
): Theme => ({ ...(THEMES[name ?? "electric"] ?? electric), ...(overrides ?? {}) });

/** Adds alpha to a #rrggbb colour. Leaves other formats untouched. */
export const alpha = (hex: string, a: number): string => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

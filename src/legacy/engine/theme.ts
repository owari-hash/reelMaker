export const EPLUG_THEME = {
  bg: "#060d0a",
  bgDeep: "#040806",
  forestDark: "#0d1f17",
  forest: "#15653f",
  brand: "#1b7c4e",
  emerald: "#10b981",
  emeraldBright: "#34d399",
  mint: "#d8ece1",
  text: "#f8fafc",
  muted: "#9fb5a9",
  hairline: "rgba(216, 236, 225, 0.14)",
  emeraldBorder: "rgba(52, 211, 153, 0.36)",
  cardGlass: "rgba(13, 31, 23, 0.72)",
} as const;

export const FONT_STACK =
  "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif";

/** Platform-safe margins for 1080x1920 vertical Reels / TikTok / Shorts */
export const SAFE_AREA = {
  top: 200,
  bottom: 270,
  horizontal: 68,
} as const;

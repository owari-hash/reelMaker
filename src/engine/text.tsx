import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useTheme } from "./context";
import { alpha, type TextMotion, type Theme } from "./themes";

export interface Word {
  text: string;
  accent: boolean;
}

/** "Hello *big world*\nnext" -> [[Hello, big*, world*], [next]] */
export const parseMarkup = (input: string): Word[][] => {
  let accent = false;
  return input.split(/\n|\\n/).map((line) =>
    line
      .split(/\s+/)
      .filter(Boolean)
      .map((raw) => {
        let t = raw;
        const opens = t.startsWith("*");
        if (opens) {
          accent = true;
          t = t.slice(1);
        }
        const wordAccent = accent;
        if (t.endsWith("*")) {
          accent = false;
          t = t.slice(0, -1);
        } else if (t.includes("*")) {
          // e.g. "*word*," -> strip markers, keep punctuation
          const idx = t.indexOf("*");
          t = t.slice(0, idx) + t.slice(idx + 1);
          accent = false;
        }
        return { text: t, accent: wordAccent };
      })
      .filter((w) => w.text.length > 0)
  );
};

export const stripMarkup = (input: string) => input.replace(/\*/g, "").replace(/\\n|\n/g, " ");

/**
 * Pick the largest font size (px) at which `text` wraps into `maxWidth`
 * without any single word overflowing, and fits within `maxHeight`.
 */
export const fitText = (
  text: string,
  theme: Theme,
  opts: { maxWidth: number; maxHeight: number; max: number; min?: number; charWidth?: number }
): number => {
  const lines = parseMarkup(text);
  const cw = opts.charWidth ?? theme.charWidth;
  const space = 0.3;
  const min = opts.min ?? 40;
  for (let size = opts.max; size > min; size -= 2) {
    let lineCount = 0;
    let overflow = false;
    for (const words of lines) {
      let width = 0;
      lineCount += 1;
      for (const w of words) {
        const ww = (w.text.length * cw + (w.accent ? 0.34 : 0)) * size;
        if (ww > opts.maxWidth) overflow = true;
        const next = width === 0 ? ww : width + space * size + ww;
        if (next > opts.maxWidth && width > 0) {
          lineCount += 1;
          width = ww;
        } else {
          width = next;
        }
      }
    }
    if (overflow) continue;
    if (lineCount * size * theme.lineHeight <= opts.maxHeight) return size;
  }
  return min;
};

const wordEntrance = (motion: TextMotion, p: number): React.CSSProperties => {
  switch (motion) {
    case "pop":
      return {
        opacity: interpolate(p, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
        transform: `translateY(${interpolate(p, [0, 1], [0.35, 0])}em) scale(${interpolate(p, [0, 1], [0.55, 1])}) rotate(${interpolate(p, [0, 1], [-6, 0])}deg)`,
      };
    case "slam":
      return {
        opacity: interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
        transform: `scale(${interpolate(p, [0, 1], [2.1, 1])})`,
        filter: `blur(${interpolate(p, [0, 0.6], [12, 0], { extrapolateRight: "clamp" })}px)`,
      };
    case "rise":
    default:
      return {
        opacity: interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
        transform: `translateY(${interpolate(p, [0, 1], [0.7, 0])}em)`,
        filter: `blur(${interpolate(p, [0, 0.7], [10, 0], { extrapolateRight: "clamp" })}px)`,
      };
  }
};

const springFor = (motion: TextMotion) =>
  motion === "slam"
    ? { damping: 20, stiffness: 260, mass: 0.6 }
    : motion === "pop"
    ? { damping: 11, stiffness: 170, mass: 0.7 }
    : { damping: 18, stiffness: 120 };

const AccentWord: React.FC<{
  word: string;
  theme: Theme;
  progress: number;
  color: string;
}> = ({ word, theme, progress, color }) => {
  const fill = interpolate(progress, [0.4, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  switch (theme.highlight) {
    case "box":
      return (
        <span style={{ position: "relative", display: "inline-block", padding: "0 0.14em", color: fill > 0.5 ? theme.onPrimary : color }}>
          <span
            style={{
              position: "absolute",
              inset: "0.04em -0.02em -0.02em -0.02em",
              background: theme.accent,
              transform: `scaleX(${fill}) skewX(${theme.name === "bold" ? -6 : 0}deg)`,
              transformOrigin: "left center",
              borderRadius: theme.radius > 0 ? Math.min(14, theme.radius / 3) : 0,
              zIndex: 0,
            }}
          />
          <span style={{ position: "relative", zIndex: 1 }}>{word}</span>
        </span>
      );
    case "underline":
      return (
        <span style={{ position: "relative", display: "inline-block", color: theme.primary }}>
          <span
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: "0.06em",
              height: "0.26em",
              background: alpha(theme.accent, 0.28),
              transform: `scaleX(${fill})`,
              transformOrigin: "left center",
              borderRadius: 6,
            }}
          />
          <span style={{ position: "relative" }}>{word}</span>
        </span>
      );
    case "glow":
      return (
        <span
          style={{
            color: theme.accent,
            textShadow: `0 0 ${0.25 * fill}em ${alpha(theme.accent, 0.75)}, 0 0 ${0.6 * fill}em ${alpha(theme.primary, 0.45)}`,
          }}
        >
          {word}
        </span>
      );
    case "color":
    default:
      return (
        <span
          style={{
            backgroundImage: `linear-gradient(100deg, ${theme.primary}, ${theme.accent})`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          {word}
        </span>
      );
  }
};

/**
 * Headline with per-word kinetic entrance. Honours *accent* and \n markup and
 * the theme's casing, font and motion style.
 */
export const KineticText: React.FC<{
  text: string;
  size: number;
  delay?: number;
  /** Frames between words. */
  stagger?: number;
  align?: "left" | "center";
  color?: string;
  motion?: TextMotion;
  font?: string;
  weight?: number;
  style?: React.CSSProperties;
}> = ({ text, size, delay = 0, stagger = 3, align = "left", color, motion, font, weight, style }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = motion ?? theme.textMotion;
  const lines = parseMarkup(text);
  const textColor = color ?? theme.text;

  if (m === "type") {
    const full = lines.map((l) => l.map((w) => w.text).join(" "));
    const total = full.join("").length;
    const shown = Math.floor(
      interpolate(frame - delay, [0, Math.max(8, total * 0.9)], [0, total], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    );
    // The cursor line is the last line that has any visible characters.
    let budget = shown;
    let cursorLine = 0;
    const visible = lines.map((words, li) => {
      const parts: { text: string; accent: boolean }[] = [];
      words.forEach((w, wi) => {
        // The space before a word stays outside its highlight.
        if (wi > 0 && budget > 0) {
          parts.push({ text: " ", accent: false });
          budget -= 1;
        } else if (wi > 0) budget -= 1;
        const take = w.text.slice(0, Math.max(0, budget));
        budget -= w.text.length;
        if (take) parts.push({ text: take, accent: w.accent });
      });
      if (parts.length) cursorLine = li;
      return parts;
    });
    return (
      <div
        style={{
          fontFamily: font ?? theme.display,
          fontWeight: weight ?? theme.displayWeight,
          fontSize: size,
          lineHeight: theme.lineHeight,
          letterSpacing: theme.letterSpacing,
          textTransform: theme.uppercase ? "uppercase" : "none",
          color: textColor,
          textAlign: align,
          ...style,
        }}
      >
        {/* Render typed + untyped (hidden) chars inline per line so centering & wrapping never shift or flicker. */}
        <div>
          {lines.map((words, li) => {
            const parts = visible[li];
            const fullLine = full[li] || "\u00A0";
            const typedLen = parts.reduce((sum, p) => sum + p.text.length, 0);
            const rest = fullLine.slice(typedLen);
            return (
              <div key={li} style={{ minHeight: "1em" }}>
                {parts.map((p, pi) => (
                  <span key={pi} style={p.accent ? { color: theme.onPrimary, background: theme.accent } : undefined}>
                    {p.text}
                  </span>
                ))}
                {li === cursorLine && shown < total && <TypeCursor frame={frame} color={theme.primary} />}
                {rest && <span style={{ visibility: "hidden" }}>{rest}</span>}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  let index = 0;
  return (
    <div
      style={{
        fontFamily: font ?? theme.display,
        fontWeight: weight ?? theme.displayWeight,
        fontSize: size,
        lineHeight: theme.lineHeight,
        letterSpacing: theme.letterSpacing,
        textTransform: theme.uppercase ? "uppercase" : "none",
        color: textColor,
        textAlign: align,
        ...style,
      }}
    >
      {lines.map((words, li) => (
        <div
          key={li}
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: align === "center" ? "center" : "flex-start",
            columnGap: "0.26em",
          }}
        >
          {words.map((w, wi) => {
            const i = index++;
            const p = spring({
              frame: frame - delay - i * stagger,
              fps,
              config: springFor(m),
            });
            return (
              <span key={wi} style={{ display: "inline-block", whiteSpace: "nowrap", ...wordEntrance(m, p) }}>
                {w.accent ? <AccentWord word={w.text} theme={theme} progress={p} color={textColor} /> : w.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Zero-width smooth pulse cursor: never reflows lines or strobes harshly. */
export const TypeCursor: React.FC<{ frame: number; color: string }> = ({ frame, color }) => (
  <span style={{ position: "relative", display: "inline-block", width: 0 }}>
    <span
      style={{
        position: "absolute",
        left: "0.06em",
        bottom: 0,
        color,
        opacity: 0.45 + 0.55 * Math.abs(Math.sin((frame / 15) * Math.PI)),
      }}
    >
      ▌
    </span>
  </span>
);

/** Small label above headlines. Style varies by theme. */
export const Kicker: React.FC<{ text: string; delay?: number; align?: "left" | "center" }> = ({
  text,
  delay = 0,
  align = "left",
}) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 140 } });
  const solid = theme.name === "bold" || theme.name === "sunset";
  return (
    <div style={{ display: "flex", justifyContent: align === "center" ? "center" : "flex-start" }}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          padding: solid ? "12px 22px" : "12px 24px 12px 18px",
          borderRadius: theme.radius === 0 ? 0 : 999,
          background: solid ? theme.accent : alpha(theme.primary, theme.dark ? 0.14 : 0.1),
          border: solid ? "none" : `2px solid ${alpha(theme.primary, 0.45)}`,
          color: solid ? theme.onPrimary : theme.primary,
          fontFamily: theme.name === "terminal" ? theme.mono : theme.body,
          fontWeight: 800,
          fontSize: 30,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          opacity: p,
          transform: `translateX(${interpolate(p, [0, 1], [-40, 0])}px)`,
          clipPath: `inset(0 ${interpolate(p, [0, 1], [100, 0])}% 0 0)`,
        }}
      >
        {!solid && (
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: theme.primary,
              boxShadow: theme.glow ? `0 0 16px ${theme.primary}` : undefined,
            }}
          />
        )}
        {theme.name === "terminal" ? `> ${text}` : text}
      </div>
    </div>
  );
};

/** Supporting paragraph that fades up. */
export const BodyText: React.FC<{
  text: string;
  delay?: number;
  size?: number;
  align?: "left" | "center";
  color?: string;
  style?: React.CSSProperties;
}> = ({ text, delay = 0, size = 42, align = "left", color, style }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 110 } });
  return (
    <div
      style={{
        fontFamily: theme.body,
        fontWeight: 500,
        fontSize: size,
        lineHeight: 1.32,
        color: color ?? theme.muted,
        textAlign: align,
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
        ...style,
      }}
    >
      {parseMarkup(text).map((words, i) => (
        <div key={i}>
          {words.map((w, j) => (
            <React.Fragment key={j}>
              {j > 0 ? " " : ""}
              {w.accent ? <span style={{ color: theme.primary, fontWeight: 800 }}>{w.text}</span> : w.text}
            </React.Fragment>
          ))}
        </div>
      ))}
    </div>
  );
};

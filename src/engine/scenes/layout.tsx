import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useReel, useTheme } from "../context";
import { Glyph } from "../glyphs";
import { alpha } from "../themes";
import type { IconName } from "../types";

/**
 * Content box for 1080x1920. Leaves room for the brand bar at the top and the
 * captions + platform UI (likes, description) at the bottom.
 */
export const BOX = {
  top: 250,
  bottom: 1420,
  x: 72,
  width: 1080 - 72 * 2,
} as const;

export const SceneFrame: React.FC<{
  children: React.ReactNode;
  justify?: "center" | "flex-start" | "space-between";
  align?: "left" | "center";
  gap?: number;
  style?: React.CSSProperties;
}> = ({ children, justify = "center", align = "left", gap = 36, style }) => {
  const { hasCaptions } = useReel();
  const bottom = hasCaptions ? BOX.bottom : 1620;
  return (
  <AbsoluteFill
    style={{
      top: BOX.top,
      height: bottom - BOX.top,
      left: BOX.x,
      width: BOX.width,
      display: "flex",
      flexDirection: "column",
      // "safe" keeps tall content pinned to the top instead of spilling upward.
      justifyContent: justify === "center" ? "safe center" : justify,
      alignItems: align === "center" ? "center" : "stretch",
      textAlign: align,
      gap,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
  );
};

/** Slow camera drift across the whole scene so nothing is ever static. */
export const Drift: React.FC<{ children: React.ReactNode; amount?: number }> = ({ children, amount = 0.05 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, Math.max(1, durationInFrames)], [1, 1 + amount]);
  return <AbsoluteFill style={{ transform: `scale(${scale})` }}>{children}</AbsoluteFill>;
};

export const usePop = (delay: number, config = { damping: 14, stiffness: 150 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config });
};

/** Rounded surface that respects the theme's card style. */
export const Card: React.FC<{
  children: React.ReactNode;
  highlight?: boolean;
  style?: React.CSSProperties;
}> = ({ children, highlight, style }) => {
  const t = useTheme();
  const solidTheme = t.name === "bold";
  return (
    <div
      style={{
        position: "relative",
        borderRadius: t.radius,
        background: solidTheme ? (highlight ? t.accent : "#0a0a0a") : t.surface,
        border: solidTheme ? "none" : `2px solid ${highlight ? t.primary : t.surfaceBorder}`,
        boxShadow: t.dark
          ? highlight && t.glow
            ? `0 30px 80px rgba(0,0,0,0.45), 0 0 60px ${alpha(t.primary, 0.25)}`
            : "0 30px 80px rgba(0,0,0,0.4)"
          : "0 24px 60px rgba(10, 40, 25, 0.10), 0 2px 6px rgba(10,40,25,0.06)",
        backdropFilter: t.dark && !solidTheme ? "blur(18px)" : undefined,
        color: solidTheme && highlight ? t.onPrimary : t.text,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Icon inside a filled badge. */
export const IconBadge: React.FC<{ name: IconName; size?: number; filled?: boolean; pulse?: boolean }> = ({
  name,
  size = 96,
  filled = true,
  pulse,
}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const ring = pulse ? (frame % 45) / 45 : 0;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      {pulse && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: t.radius === 0 ? 0 : size * 0.32,
            border: `3px solid ${t.primary}`,
            transform: `scale(${1 + ring * 0.6})`,
            opacity: 1 - ring,
          }}
        />
      )}
      <div
        style={{
          width: size,
          height: size,
          borderRadius: t.radius === 0 ? 0 : size * 0.32,
          background: filled ? t.primary : alpha(t.primary, 0.14),
          border: filled ? "none" : `2px solid ${alpha(t.primary, 0.5)}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: filled && t.glow ? `0 0 40px ${alpha(t.primary, 0.55)}` : undefined,
        }}
      >
        <Glyph name={name} size={size * 0.52} color={filled ? t.onPrimary : t.primary} />
      </div>
    </div>
  );
};

import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useTheme } from "../context";
import { Glyph } from "../glyphs";
import { Kicker, KineticText, fitText } from "../text";
import { alpha } from "../themes";
import type { CompareScene, FeaturesScene, StatScene, StepsScene } from "../types";
import { BOX, Card, Drift, IconBadge, SceneFrame, usePop } from "./layout";

const fmt = (n: number, decimals: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const Stat: React.FC<{ scene: StatScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const variant = scene.variant ?? "ring";
  const decimals = scene.decimals ?? 0;
  const countEnd = 46;
  const progress = interpolate(frame, [6, countEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const from = scene.from ?? 0;
  const value = from + (scene.value - from) * progress;
  const max = scene.max ?? scene.value;
  const fill = Math.min(1, value / max);
  const display = `${scene.prefix ?? ""}${fmt(value, decimals)}`;
  const finalDigits = `${scene.prefix ?? ""}${fmt(scene.value, decimals)}`.length;
  const landed = usePop(countEnd, { damping: 8, stiffness: 200 });
  const punch = 1 + (frame >= countEnd ? 0.08 * (1 - landed) : 0);

  const numberWidth = variant === "ring" ? 560 : BOX.width;
  const numSize = Math.min(variant === "ring" ? 230 : 330, numberWidth / (finalDigits * 0.66 + (scene.suffix ? 0.2 : 0)));

  const number = (
    <div style={{ textAlign: "center", transform: `scale(${punch})` }}>
      <div
        style={{
          fontFamily: t.display,
          fontWeight: t.displayWeight,
          fontSize: numSize,
          lineHeight: 0.95,
          letterSpacing: "-0.04em",
          fontVariantNumeric: "tabular-nums",
          color: t.text,
          textShadow: t.glow ? `0 0 60px ${alpha(t.primary, 0.5)}` : undefined,
        }}
      >
        {display}
      </div>
      {scene.suffix && (
        <div
          style={{
            fontFamily: t.display,
            fontWeight: t.displayWeight,
            fontSize: numSize * 0.34,
            color: t.name === "bold" ? t.accent : t.primary,
            textTransform: t.uppercase ? "uppercase" : "none",
            marginTop: 8,
          }}
        >
          {scene.suffix}
        </div>
      )}
    </div>
  );

  let visual: React.ReactNode = number;
  if (variant === "ring") {
    const size = 820;
    const r = 360;
    const ticks = 60;
    const sweep = 270;
    const startDeg = 135;
    visual = (
      <div style={{ position: "relative", width: size, height: size, alignSelf: "center" }}>
        <svg width={size} height={size} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: ticks }, (_, i) => {
            const f = i / (ticks - 1);
            const a = ((startDeg + f * sweep) * Math.PI) / 180;
            const major = i % 5 === 0;
            const r1 = r - (major ? 44 : 26);
            const on = f <= fill;
            return (
              <line
                key={i}
                x1={size / 2 + Math.cos(a) * r1}
                y1={size / 2 + Math.sin(a) * r1}
                x2={size / 2 + Math.cos(a) * r}
                y2={size / 2 + Math.sin(a) * r}
                stroke={on ? (f > 0.8 ? t.accent : t.primary) : alpha(t.text, 0.14)}
                strokeWidth={major ? 9 : 6}
                strokeLinecap="round"
                style={on && t.glow ? { filter: `drop-shadow(0 0 8px ${t.primary})` } : undefined}
              />
            );
          })}
          {(() => {
            const a = ((startDeg + fill * sweep) * Math.PI) / 180;
            return (
              <circle
                cx={size / 2 + Math.cos(a) * (r + 26)}
                cy={size / 2 + Math.sin(a) * (r + 26)}
                r={14}
                fill={t.accent}
                style={t.glow ? { filter: `drop-shadow(0 0 14px ${t.accent})` } : undefined}
              />
            );
          })()}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{number}</div>
      </div>
    );
  } else if (variant === "bar") {
    const segs = 12;
    visual = (
      <div style={{ display: "flex", flexDirection: "column", gap: 50 }}>
        {number}
        <div style={{ display: "flex", gap: 10, height: 64 }}>
          {Array.from({ length: segs }, (_, i) => {
            const on = (i + 1) / segs <= fill + 0.001;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  borderRadius: t.radius === 0 ? 0 : 14,
                  background: on ? (i >= segs - 2 ? t.accent : t.primary) : alpha(t.text, 0.1),
                  boxShadow: on && t.glow ? `0 0 24px ${alpha(t.primary, 0.6)}` : undefined,
                  transform: `scaleY(${on ? 1 : 0.7})`,
                }}
              />
            );
          })}
        </div>
      </div>
    );
  }

  const labelSize = fitText(scene.label, t, { maxWidth: BOX.width, maxHeight: 220, max: 84, min: 40 });
  return (
    <Drift amount={0.04}>
      <SceneFrame align="center" gap={30}>
        {scene.kicker && <Kicker text={scene.kicker} align="center" />}
        {visual}
        <KineticText text={scene.label} size={labelSize} align="center" delay={14} stagger={2} />
        {scene.chips && scene.chips.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, marginTop: 10 }}>
            {scene.chips.map((c, i) => (
              <Chip key={i} text={c} delay={30 + i * 5} />
            ))}
          </div>
        )}
      </SceneFrame>
    </Drift>
  );
};

const Chip: React.FC<{ text: string; delay: number }> = ({ text, delay }) => {
  const t = useTheme();
  const p = usePop(delay);
  return (
    <div
      style={{
        padding: "16px 28px",
        borderRadius: t.radius === 0 ? 0 : 999,
        background: t.name === "bold" ? "#0a0a0a" : alpha(t.primary, t.dark ? 0.14 : 0.1),
        border: t.name === "bold" ? "none" : `2px solid ${alpha(t.primary, 0.4)}`,
        color: t.text,
        fontFamily: t.body,
        fontWeight: 700,
        fontSize: 34,
        opacity: p,
        transform: `scale(${0.6 + 0.4 * p})`,
      }}
    >
      {text}
    </div>
  );
};

export const Steps: React.FC<{ scene: StepsScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const n = scene.steps.length;
  const titleSize = fitText(scene.title, t, { maxWidth: BOX.width, maxHeight: 300, max: 120 });
  const firstAt = 14;
  const span = Math.max(1, durationInFrames - firstAt - 20);
  const per = span / n;
  const active = Math.min(n - 1, Math.max(0, Math.floor((frame - firstAt) / per)));
  const line = interpolate(frame, [firstAt, firstAt + span * 0.92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rowGap = n > 3 ? 26 : 40;
  const badge = n > 3 ? 104 : 124;

  return (
    <SceneFrame gap={56}>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {scene.kicker && <Kicker text={scene.kicker} />}
        <KineticText text={scene.title} size={titleSize} delay={4} stagger={3} />
      </div>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: rowGap }}>
        <div
          style={{
            position: "absolute",
            left: badge / 2 - 4,
            top: badge / 2,
            bottom: badge / 2,
            width: 8,
            borderRadius: 8,
            background: alpha(t.text, 0.1),
          }}
        >
          <div
            style={{
              width: "100%",
              height: `${line * 100}%`,
              borderRadius: 8,
              background: `linear-gradient(${t.primary}, ${t.accent})`,
              boxShadow: t.glow ? `0 0 20px ${t.primary}` : undefined,
            }}
          />
        </div>
        {scene.steps.map((s, i) => {
          // Rows land quickly; the "active" highlight then walks down over the scene.
          const start = firstAt + 6 + i * 7;
          const p = popAt(frame, start, fps);
          const isActive = i === active;
          const done = i < active;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 34,
                opacity: p * (isActive ? 1 : done ? 0.7 : 0.55),
                transform: `translateX(${(1 - p) * 120}px) scale(${isActive ? 1.02 : 0.97})`,
                transformOrigin: "left center",
              }}
            >
              <div
                style={{
                  width: badge,
                  height: badge,
                  flexShrink: 0,
                  borderRadius: t.radius === 0 ? 0 : badge * 0.3,
                  background: isActive || done ? t.primary : t.dark ? t.bg2 : "#fff",
                  border: `3px solid ${t.primary}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: isActive && t.glow ? `0 0 50px ${alpha(t.primary, 0.7)}` : undefined,
                  zIndex: 1,
                }}
              >
                {done ? (
                  <Glyph name="check" size={badge * 0.5} color={t.onPrimary} strokeWidth={3.2} />
                ) : s.icon ? (
                  <Glyph name={s.icon} size={badge * 0.48} color={isActive ? t.onPrimary : t.primary} />
                ) : (
                  <span style={{ fontFamily: t.display, fontWeight: 900, fontSize: badge * 0.46, color: isActive ? t.onPrimary : t.primary }}>{i + 1}</span>
                )}
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily: t.body,
                    fontSize: 30,
                    fontWeight: 800,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: t.primary,
                    marginBottom: 6,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div style={{ fontFamily: t.display, fontWeight: t.displayWeight >= 800 ? 800 : t.displayWeight, fontSize: n > 3 ? 54 : 64, lineHeight: 1.05, color: t.text, textTransform: t.uppercase ? "uppercase" : "none", letterSpacing: t.letterSpacing }}>
                  {s.title}
                </div>
                {s.text && (
                  <div style={{ fontFamily: t.body, fontWeight: 500, fontSize: 34, lineHeight: 1.3, color: t.muted, marginTop: 8 }}>{s.text}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </SceneFrame>
  );
};

/** spring() without a hook so it can be called inside .map. */
const popAt = (frame: number, start: number, fps: number) =>
  spring({ frame: frame - start, fps, config: { damping: 15, stiffness: 140 } });

export const Features: React.FC<{ scene: FeaturesScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleSize = fitText(scene.title, t, { maxWidth: BOX.width, maxHeight: 300, max: 120 });
  const grid = scene.items.length === 4 && scene.items.every((i) => (i.text ?? "").length < 40);
  return (
    <SceneFrame gap={50}>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {scene.kicker && <Kicker text={scene.kicker} />}
        <KineticText text={scene.title} size={titleSize} delay={4} stagger={3} />
      </div>
      <div
        style={{
          display: grid ? "grid" : "flex",
          gridTemplateColumns: grid ? "1fr 1fr" : undefined,
          flexDirection: grid ? undefined : "column",
          gap: 26,
        }}
      >
        {scene.items.map((item, i) => {
          const p = popAt(frame, 14 + i * 7, fps);
          return (
            <Card
              key={i}
              highlight={i === 0}
              style={{
                padding: grid ? "40px 34px" : "34px 36px",
                display: "flex",
                flexDirection: grid ? "column" : "row",
                alignItems: grid ? "flex-start" : "center",
                gap: grid ? 24 : 32,
                opacity: p,
                transform: `translateY(${(1 - p) * 80}px) scale(${0.85 + 0.15 * p})`,
              }}
            >
              <IconBadge name={item.icon ?? "spark"} size={grid ? 96 : 104} filled={i === 0 || t.name !== "bold"} />
              <div>
                <div
                  style={{
                    fontFamily: t.display,
                    fontWeight: Math.min(800, t.displayWeight),
                    fontSize: grid ? 46 : 52,
                    lineHeight: 1.08,
                    letterSpacing: t.letterSpacing,
                    textTransform: t.uppercase ? "uppercase" : "none",
                    color: "inherit",
                  }}
                >
                  {item.title}
                </div>
                {item.text && (
                  <div style={{ fontFamily: t.body, fontWeight: 500, fontSize: 32, lineHeight: 1.3, marginTop: 8, color: t.name === "bold" && i === 0 ? t.onPrimary : t.muted }}>
                    {item.text}
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </SceneFrame>
  );
};

export const Compare: React.FC<{ scene: CompareScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleSize = scene.title ? fitText(scene.title, t, { maxWidth: BOX.width, maxHeight: 260, max: 110 }) : 0;
  const beforeP = popAt(frame, 8, fps);
  const afterP = popAt(frame, 34, fps);
  const strike = interpolate(frame, [26, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const column = (side: "before" | "after") => {
    const data = scene[side];
    const good = side === "after";
    const p = good ? afterP : beforeP;
    return (
      <Card
        highlight={good}
        style={{
          padding: "38px 40px",
          opacity: good ? p : p * (1 - strike * 0.35),
          transform: `translateY(${(1 - p) * 100}px) scale(${good ? 0.9 + 0.1 * p : 1 - strike * 0.04})`,
          filter: good ? undefined : `grayscale(${strike})`,
        }}
      >
        <div
          style={{
            fontFamily: t.body,
            fontWeight: 900,
            fontSize: 32,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: good ? (t.name === "bold" ? t.onPrimary : t.primary) : t.muted,
            marginBottom: 22,
          }}
        >
          {data.label}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {data.items.map((it, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  flexShrink: 0,
                  borderRadius: 999,
                  background: good ? (t.name === "bold" ? t.onPrimary : t.primary) : alpha("#ef4444", 0.18),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Glyph name={good ? "check" : "x"} size={30} color={good ? (t.name === "bold" ? t.accent : t.onPrimary) : "#f87171"} strokeWidth={3.2} />
              </div>
              <div
                style={{
                  fontFamily: t.body,
                  fontWeight: good ? 800 : 600,
                  fontSize: 48,
                  color: good ? (t.name === "bold" ? t.onPrimary : t.text) : t.muted,
                  textDecoration: good ? undefined : strike > 0.5 ? "line-through" : undefined,
                }}
              >
                {it}
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  };

  return (
    <SceneFrame gap={40}>
      {scene.kicker && <Kicker text={scene.kicker} />}
      {scene.title && <KineticText text={scene.title} size={titleSize} delay={2} stagger={3} />}
      {column("before")}
      {column("after")}
    </SceneFrame>
  );
};


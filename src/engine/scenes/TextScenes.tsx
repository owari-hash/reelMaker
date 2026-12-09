import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useReel, useTheme } from "../context";
import { Glyph } from "../glyphs";
import { BodyText, Kicker, KineticText, fitText } from "../text";
import { alpha } from "../themes";
import type { CtaScene, HookScene, QuoteScene, StatementScene } from "../types";
import { BOX, Drift, IconBadge, SceneFrame, usePop } from "./layout";

/** Expanding rings on scene start — a visual "hit" for the opening beat. */
const Shockwave: React.FC<{ y: number }> = ({ y }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  return (
    <>
      {[0, 7, 14].map((d) => {
        const p = interpolate(frame - d, [0, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        if (p <= 0 || p >= 1) return null;
        const size = 200 + p * 1500;
        return (
          <div
            key={d}
            style={{
              position: "absolute",
              left: 540 - size / 2,
              top: y - size / 2,
              width: size,
              height: size,
              borderRadius: t.radius === 0 ? 0 : "50%",
              border: `${6 * (1 - p) + 1}px solid ${t.primary}`,
              opacity: (1 - p) * 0.7,
              transform: t.radius === 0 ? `rotate(${45 + p * 30}deg)` : undefined,
            }}
          />
        );
      })}
    </>
  );
};

export const Hook: React.FC<{ scene: HookScene }> = ({ scene }) => {
  const t = useTheme();
  const center = t.name === "clean" || t.name === "midnight";
  const align = center ? "center" : "left";
  const size = fitText(scene.title, t, { maxWidth: BOX.width, maxHeight: 820, max: 210 });
  return (
    <Drift amount={0.06}>
      <Shockwave y={820} />
      <SceneFrame align={align} gap={44}>
        {scene.kicker && <Kicker text={scene.kicker} align={align} delay={0} />}
        {/* Lands fast: the first frames double as the platform thumbnail. */}
        <KineticText text={scene.title} size={size} align={align} delay={0} stagger={3} />
        {scene.subtitle && <BodyText text={scene.subtitle} align={align} delay={16} size={46} />}
      </SceneFrame>
    </Drift>
  );
};

export const Statement: React.FC<{ scene: StatementScene }> = ({ scene }) => {
  const t = useTheme();
  const center = t.name === "clean" || t.name === "midnight" || t.name === "sunset";
  const align = center ? "center" : "left";
  const size = fitText(scene.title, t, { maxWidth: BOX.width, maxHeight: 640, max: 150 });
  const pop = usePop(0);
  return (
    <Drift amount={0.04}>
      <SceneFrame align={align} gap={40}>
        {scene.icon && (
          <div
            style={{
              display: "flex",
              justifyContent: center ? "center" : "flex-start",
              transform: `scale(${pop}) rotate(${interpolate(pop, [0, 1], [-25, 0])}deg)`,
            }}
          >
            <IconBadge name={scene.icon} size={150} pulse />
          </div>
        )}
        {scene.kicker && <Kicker text={scene.kicker} align={align} delay={4} />}
        <KineticText text={scene.title} size={size} align={align} delay={8} stagger={3} />
        {scene.body && <BodyText text={scene.body} align={align} delay={20} size={44} />}
      </SceneFrame>
    </Drift>
  );
};

export const Quote: React.FC<{ scene: QuoteScene }> = ({ scene }) => {
  const t = useTheme();
  const size = fitText(scene.quote, t, { maxWidth: BOX.width, maxHeight: 700, max: 110, charWidth: t.charWidth * 0.95 });
  const mark = usePop(0);
  const who = usePop(26);
  return (
    <Drift amount={0.035}>
      <SceneFrame gap={30}>
        <div
          style={{
            fontFamily: t.display,
            fontWeight: 900,
            fontSize: 340,
            lineHeight: 0.6,
            height: 170,
            color: t.primary,
            transform: `scale(${mark})`,
            transformOrigin: "left top",
            textShadow: t.glow ? `0 0 60px ${alpha(t.primary, 0.6)}` : undefined,
          }}
        >
          “
        </div>
        <KineticText text={scene.quote} size={size} delay={6} stagger={2} motion="rise" style={{ textTransform: "none" }} />
        {scene.author && (
          <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: who, transform: `translateY(${(1 - who) * 30}px)`, marginTop: 20 }}>
            <div
              style={{
                width: 100,
                height: 100,
                borderRadius: 999,
                background: t.primary,
                color: t.onPrimary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: t.display,
                fontWeight: 900,
                fontSize: 46,
              }}
            >
              {scene.author.trim().charAt(0)}
            </div>
            <div>
              <div style={{ fontFamily: t.body, fontWeight: 800, fontSize: 42, color: t.text }}>{scene.author}</div>
              {scene.role && <div style={{ fontFamily: t.body, fontWeight: 500, fontSize: 32, color: t.muted }}>{scene.role}</div>}
            </div>
          </div>
        )}
      </SceneFrame>
    </Drift>
  );
};

export const Cta: React.FC<{ scene: CtaScene }> = ({ scene }) => {
  const t = useTheme();
  const { spec } = useReel();
  const frame = useCurrentFrame();
  const logoPop = usePop(0, { damping: 11, stiffness: 120 });
  const btn = usePop(26, { damping: 12, stiffness: 140 });
  const size = fitText(scene.title, t, { maxWidth: BOX.width, maxHeight: 520, max: 150 });
  const logo = spec.brand?.logo;
  const nudge = Math.sin(frame / 5) * 8;
  const breathe = 1 + Math.sin(frame / 9) * 0.025;
  const url = scene.url ?? spec.brand?.url;

  return (
    <SceneFrame align="center" gap={46}>
      {logo && (
        <div style={{ position: "relative", width: 220, height: 220, transform: `scale(${logoPop})` }}>
          {[0, 1].map((i) => {
            const r = ((frame + i * 22) % 44) / 44;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: t.radius === 0 ? 0 : 60,
                  border: `4px solid ${t.primary}`,
                  transform: `scale(${1 + r * 0.7})`,
                  opacity: (1 - r) * 0.8,
                }}
              />
            );
          })}
          <Img
            src={staticFile(logo)}
            style={{
              width: 220,
              height: 220,
              borderRadius: t.radius === 0 ? 0 : 60,
              boxShadow: t.glow ? `0 0 80px ${alpha(t.primary, 0.6)}` : "0 30px 60px rgba(0,0,0,0.3)",
              transform: `rotate(${interpolate(logoPop, [0, 1], [-90, 0])}deg)`,
            }}
          />
        </div>
      )}
      {scene.kicker && <Kicker text={scene.kicker} align="center" delay={6} />}
      <KineticText text={scene.title} size={size} align="center" delay={10} stagger={3} />
      {scene.subtitle && <BodyText text={scene.subtitle} align="center" delay={20} size={42} />}
      {scene.button && (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 22,
            padding: "34px 60px",
            borderRadius: t.radius === 0 ? 0 : 999,
            background: t.name === "bold" ? t.accent : t.primary,
            color: t.onPrimary,
            fontFamily: t.body,
            fontWeight: 900,
            fontSize: 50,
            boxShadow: t.glow ? `0 0 70px ${alpha(t.primary, 0.6)}` : "0 24px 50px rgba(0,0,0,0.25)",
            transform: `scale(${btn * breathe})`,
            textTransform: t.uppercase ? "uppercase" : "none",
          }}
        >
          {scene.button}
          <span style={{ transform: `translateX(${nudge}px)` }}>
            <Glyph name="arrow" size={54} color={t.onPrimary} strokeWidth={3} />
          </span>
        </div>
      )}
      {url && (
        <div
          style={{
            fontFamily: t.name === "terminal" ? t.mono : t.body,
            fontWeight: 800,
            fontSize: 48,
            letterSpacing: "0.04em",
            color: t.name === "bold" ? t.text : t.primary,
            opacity: btn,
          }}
        >
          {url}
        </div>
      )}
    </SceneFrame>
  );
};

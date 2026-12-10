import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { useReel, useTheme } from "../context";
import { Glyph } from "../glyphs";
import { BodyText, Kicker, KineticText, fitText } from "../text";
import { alpha } from "../themes";
import type { CtaScene, HookScene, QuoteScene, StatementScene } from "../types";
import { BOX, Drift, IconBadge, SceneFrame, usePop } from "./layout";
import { SceneLayout } from "./SceneLayout";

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
  return (
    <Drift amount={0.05}>
      {t.layout === "stage" && <Shockwave y={820} />}
      <SceneLayout title={scene.title} kicker={scene.kicker} subtitle={scene.subtitle} />
    </Drift>
  );
};

export const Statement: React.FC<{ scene: StatementScene }> = ({ scene }) => {
  const pop = usePop(0, { damping: 9, stiffness: 140 });
  const visual = scene.icon ? (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${pop}) rotate(${interpolate(pop, [0, 1], [-25, 0])}deg)` }}>
        <IconBadge name={scene.icon} size={360} pulse />
      </div>
    </div>
  ) : undefined;
  return (
    <Drift amount={0.04}>
      <SceneLayout title={scene.title} kicker={scene.kicker} subtitle={visual ? undefined : scene.body} visual={visual} />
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

/** End card visual: logo, then contacts (or url), then an optional button. */
const CtaVisual: React.FC<{ scene: CtaScene }> = ({ scene }) => {
  const t = useTheme();
  const { spec } = useReel();
  const frame = useCurrentFrame();
  const logoPop = usePop(0, { damping: 11, stiffness: 120 });
  const logo = spec.brand?.logo;
  const contacts = scene.contacts ?? [];
  const logoSize = contacts.length ? 180 : 230;
  const url = contacts.length ? undefined : scene.url ?? spec.brand?.url;
  const nudge = Math.sin(frame / 5) * 8;
  const btn = usePop(20, { damping: 12, stiffness: 140 });
  const chipBg = t.name === "bold" ? t.accent : t.dark ? alpha("#ffffff", 0.1) : "#ffffff";
  const chipInk = t.name === "bold" ? t.onPrimary : t.text;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 44 }}>
      {logo && (
        <div style={{ position: "relative", width: logoSize, height: logoSize, transform: `scale(${logoPop})` }}>
          {[0, 1].map((i) => {
            const r = ((frame + i * 22) % 44) / 44;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: t.radius === 0 ? 0 : 64,
                  border: `4px solid ${t.primary}`,
                  transform: `scale(${1 + r * 0.6})`,
                  opacity: (1 - r) * 0.7,
                }}
              />
            );
          })}
          <Img
            src={staticFile(logo)}
            style={{
              width: logoSize,
              height: logoSize,
              borderRadius: t.radius === 0 ? 0 : logoSize * 0.28,
              boxShadow: t.glow ? `0 0 80px ${alpha(t.primary, 0.6)}` : "0 30px 60px rgba(0,0,0,0.3)",
              transform: `rotate(${interpolate(logoPop, [0, 1], [-90, 0])}deg)`,
            }}
          />
        </div>
      )}
      {contacts.map((c, i) => {
        const p = usePopAt(frame, 14 + i * 8);
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 28,
              padding: "28px 52px 28px 30px",
              borderRadius: t.radius === 0 ? 0 : 999,
              background: chipBg,
              border: t.name === "bold" ? "none" : `3px solid ${alpha(t.primary, 0.55)}`,
              boxShadow: t.dark ? "0 20px 50px rgba(0,0,0,0.35)" : "0 18px 40px rgba(10,40,25,0.1)",
              opacity: p,
              transform: `translateY(${(1 - p) * 50}px) scale(${0.8 + 0.2 * p})`,
            }}
          >
            <div
              style={{
                width: 110,
                height: 110,
                borderRadius: t.radius === 0 ? 0 : 999,
                background: t.name === "bold" ? t.onPrimary : t.primary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Glyph name={c.icon ?? "phone"} size={60} color={t.name === "bold" ? t.accent : t.onPrimary} />
            </div>
            <span style={{ fontFamily: t.name === "terminal" ? t.mono : t.body, fontWeight: 900, fontSize: 84, color: chipInk, letterSpacing: "0.01em", whiteSpace: "nowrap" }}>
              {c.text}
            </span>
          </div>
        );
      })}
      {scene.button && (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 22,
            padding: "30px 56px",
            borderRadius: t.radius === 0 ? 0 : 999,
            background: t.name === "bold" ? t.accent : t.primary,
            color: t.onPrimary,
            fontFamily: t.body,
            fontWeight: 900,
            fontSize: 48,
            transform: `scale(${btn})`,
          }}
        >
          {scene.button}
          <span style={{ transform: `translateX(${nudge}px)` }}>
            <Glyph name="arrow" size={50} color={t.onPrimary} strokeWidth={3} />
          </span>
        </div>
      )}
      {url && (
        <div style={{ fontFamily: t.name === "terminal" ? t.mono : t.body, fontWeight: 800, fontSize: 56, letterSpacing: "0.04em", color: t.name === "bold" ? t.text : t.primary, opacity: btn }}>
          {url}
        </div>
      )}
    </div>
  );
};

const usePopAt = (frame: number, start: number) => spring({ frame: frame - start, fps: 30, config: { damping: 14, stiffness: 150 } });

export const Cta: React.FC<{ scene: CtaScene }> = ({ scene }) => (
  <SceneLayout title={scene.title} kicker={scene.kicker} visual={<CtaVisual scene={scene} />} />
);

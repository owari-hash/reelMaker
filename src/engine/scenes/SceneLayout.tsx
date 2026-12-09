import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useReel, useSceneInfo, useTheme } from "../context";
import { BodyText, Kicker, KineticText, fitText } from "../text";
import { alpha, type Theme } from "../themes";

/**
 * Every illustrated/text scene is "a title + a visual". The theme's layout
 * decides how those two are composed, which is what makes designs genuinely
 * different rather than recoloured.
 *
 * Visuals are drawn on a fixed 1080x900 canvas; layouts scale and frame it.
 */
export const CANVAS = { w: 1080, h: 900 } as const;

export interface LayoutProps {
  title: string;
  kicker?: string;
  subtitle?: string;
  visual?: React.ReactNode;
}

const useSpring = (delay: number, config = { damping: 16, stiffness: 120 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config });
};

/** Bottom of the usable area: captions own the band below it. */
const useContentBottom = () => (useReel().hasCaptions ? 1420 : 1640);

const Canvas: React.FC<{ children: React.ReactNode; scale: number; style?: React.CSSProperties }> = ({ children, scale, style }) => (
  <div
    style={{
      position: "absolute",
      width: CANVAS.w,
      height: CANVAS.h,
      transform: `scale(${scale})`,
      transformOrigin: "top left",
      ...style,
    }}
  >
    {children}
  </div>
);

const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ stage */

const Stage: React.FC<LayoutProps> = ({ title, kicker, subtitle, visual }) => {
  const t = useTheme();
  const bottom = useContentBottom();
  if (!visual) {
    const size = fitText(title, t, { maxWidth: 936, maxHeight: 760, max: 210 });
    return (
      <div style={{ position: "absolute", left: 72, width: 936, top: 250, height: bottom - 250, display: "flex", flexDirection: "column", justifyContent: "center", gap: 40 }}>
        {kicker && <Kicker text={kicker} align="center" />}
        <KineticText text={title} size={size} align="center" stagger={3} />
        {subtitle && <BodyText text={subtitle} align="center" delay={16} size={46} />}
      </div>
    );
  }
  const scale = Math.min(0.93, (bottom - 590) / CANVAS.h);
  const size = fitText(title, t, { maxWidth: 936, maxHeight: kicker ? 230 : 300, max: 150 });
  return (
    <>
      <div style={{ position: "absolute", left: 72, width: 936, top: 250, height: 300, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 20 }}>
        {kicker && <Kicker text={kicker} align="center" />}
        <KineticText text={title} size={size} align="center" delay={2} stagger={4} />
      </div>
      <Canvas scale={scale} style={{ left: 540 - (CANVAS.w * scale) / 2, top: 590 }}>
        {visual}
      </Canvas>
    </>
  );
};

/* ----------------------------------------------------------------- poster */

const Poster: React.FC<LayoutProps> = ({ title, kicker, subtitle, visual }) => {
  const t = useTheme();
  const { index } = useSceneInfo();
  const frame = useCurrentFrame();
  const bottom = useContentBottom();
  const num = useSpring(0, { damping: 18, stiffness: 140 });
  const bar = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const block = useSpring(6, { damping: 20, stiffness: 110 });

  const indexNum = (
    <div
      style={{
        position: "absolute",
        right: 40,
        top: 200,
        fontFamily: t.display,
        fontWeight: 700,
        fontSize: 380,
        lineHeight: 0.85,
        color: "transparent",
        WebkitTextStroke: `4px ${t.accent}`,
        opacity: 0.9,
        transform: `translateX(${(1 - num) * 300}px)`,
      }}
    >
      {pad(index + 1)}
    </div>
  );
  const sideBar = <div style={{ position: "absolute", left: 0, top: 250, width: 24, height: 560 * bar, background: t.accent }} />;
  const sideLabel = kicker ? (
    <div
      style={{
        position: "absolute",
        left: 44,
        top: 840,
        transform: "rotate(-90deg)",
        transformOrigin: "left top",
        fontFamily: t.body,
        fontWeight: 900,
        fontSize: 28,
        letterSpacing: "0.3em",
        textTransform: "uppercase",
        color: t.accent,
        whiteSpace: "nowrap",
      }}
    >
      {kicker}
    </div>
  ) : null;

  if (!visual) {
    const size = fitText(title, t, { maxWidth: 900, maxHeight: bottom - 520, max: 280 });
    return (
      <>
        {indexNum}
        {sideBar}
        <div style={{ position: "absolute", left: 80, width: 920, top: 500, height: bottom - 520, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 30 }}>
          <KineticText text={title} size={size} stagger={3} />
          {subtitle && <BodyText text={subtitle} delay={14} size={44} color={t.text} />}
        </div>
      </>
    );
  }
  const size = fitText(title, t, { maxWidth: 820, maxHeight: 400, max: 210 });
  const blockTop = 860;
  const blockH = bottom - blockTop;
  const scale = Math.min(0.8, blockH / CANVAS.h);
  return (
    <>
      {indexNum}
      {sideBar}
      {sideLabel}
      <div style={{ position: "absolute", left: 80, width: 860, top: 420, height: 420, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
        <KineticText text={title} size={size} stagger={3} />
      </div>
      {/* Solid black block bleeding off the right edge. */}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: blockTop,
          width: 1000,
          height: blockH,
          background: "#0a0a0a",
          overflow: "hidden",
          transform: `translateX(${(1 - block) * 1000}px)`,
        }}
      >
        <Canvas scale={scale} style={{ left: (1000 - CANVAS.w * scale) / 2 - 40, top: (blockH - CANVAS.h * scale) / 2 }}>
          {visual}
        </Canvas>
      </div>
    </>
  );
};

/* -------------------------------------------------------------- editorial */

const EditorialHeader: React.FC = () => {
  const t = useTheme();
  const { index, total } = useSceneInfo();
  const frame = useCurrentFrame();
  const line = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 72, right: 72, top: 230, display: "flex", alignItems: "center", gap: 24, fontFamily: t.display, fontSize: 40, color: t.text }}>
      <span style={{ color: t.primary, fontWeight: 700 }}>{pad(index + 1)}</span>
      <div style={{ flex: 1, height: 2, background: alpha(t.text, 0.25), transform: `scaleX(${line})`, transformOrigin: "left" }} />
      <span style={{ color: t.muted, fontStyle: "italic" }}>{pad(total)}</span>
    </div>
  );
};

const Editorial: React.FC<LayoutProps> = ({ title, kicker, subtitle, visual }) => {
  const t = useTheme();
  const bottom = useContentBottom();
  const card = useSpring(4, { damping: 22, stiffness: 90 });
  const smallKicker = kicker ? (
    <div style={{ fontFamily: t.body, fontWeight: 700, fontSize: 30, letterSpacing: "0.2em", textTransform: "uppercase", color: t.primary }}>— {kicker}</div>
  ) : null;

  if (!visual) {
    const size = fitText(title, t, { maxWidth: 900, maxHeight: bottom - 560, max: 190 });
    return (
      <>
        <EditorialHeader />
        <div style={{ position: "absolute", left: 72, width: 900, top: 520, height: bottom - 540, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 30 }}>
          {smallKicker}
          <KineticText text={title} size={size} motion="rise" stagger={3} />
          {subtitle && <BodyText text={subtitle} delay={18} size={42} />}
        </div>
      </>
    );
  }
  const cardTop = 310;
  const titleH = 290;
  const cardH = bottom - titleH - 40 - cardTop;
  const scale = Math.min(0.86, cardH / CANVAS.h);
  const size = fitText(title, t, { maxWidth: 936, maxHeight: titleH - (kicker ? 50 : 0), max: 130 });
  return (
    <>
      <EditorialHeader />
      <div
        style={{
          position: "absolute",
          left: 72,
          top: cardTop,
          width: 936,
          height: cardH,
          borderRadius: 36,
          background: t.surface,
          border: `1.5px solid ${t.surfaceBorder}`,
          boxShadow: "0 30px 80px rgba(10, 40, 25, 0.10)",
          overflow: "hidden",
          opacity: card,
          transform: `translateY(${(1 - card) * 60}px)`,
        }}
      >
        <Canvas scale={scale} style={{ left: (936 - CANVAS.w * scale) / 2, top: (cardH - CANVAS.h * scale) / 2 }}>
          {visual}
        </Canvas>
      </div>
      <div style={{ position: "absolute", left: 72, width: 936, top: bottom - titleH, height: titleH, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
        {smallKicker}
        <KineticText text={title} size={size} motion="rise" delay={8} stagger={3} />
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ glass */

const GlassPanel: React.FC<{ t: Theme; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, children, style }) => (
  <div
    style={{
      position: "absolute",
      borderRadius: 48,
      background: `linear-gradient(135deg, ${alpha("#ffffff", 0.14)}, ${alpha("#ffffff", 0.04)})`,
      border: `1.5px solid ${alpha("#ffffff", 0.28)}`,
      boxShadow: `0 40px 100px ${alpha("#000000", 0.45)}, inset 0 1px 0 ${alpha("#ffffff", 0.35)}`,
      backdropFilter: "blur(28px)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 18,
      padding: "30px 44px",
      color: t.text,
      ...style,
    }}
  >
    {children}
  </div>
);

const Glass: React.FC<LayoutProps> = ({ title, kicker, subtitle, visual }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const bottom = useContentBottom();
  const panel = useSpring(6, { damping: 18, stiffness: 100 });
  const float = useSpring(0, { damping: 20, stiffness: 80 });

  if (!visual) {
    const size = fitText(title, t, { maxWidth: 800, maxHeight: 520, max: 170 });
    return (
      <GlassPanel
        t={t}
        style={{
          left: 90,
          right: 90,
          top: 460,
          height: 760,
          opacity: panel,
          transform: `perspective(1600px) rotateX(${(1 - panel) * 25 + Math.sin(frame / 40) * 2}deg) translateY(${(1 - panel) * 120}px)`,
        }}
      >
        {kicker && <Kicker text={kicker} align="center" />}
        <KineticText text={title} size={size} align="center" stagger={3} />
        {subtitle && <BodyText text={subtitle} align="center" delay={16} size={42} />}
      </GlassPanel>
    );
  }
  const panelH = 280;
  const panelTop = bottom - panelH;
  const scale = Math.min(1, (panelTop + 60 - 260) / CANVAS.h);
  const size = fitText(title, t, { maxWidth: 800, maxHeight: panelH - (kicker ? 120 : 70), max: 130 });
  return (
    <>
      <div style={{ position: "absolute", inset: 0, perspective: 1800 }}>
        <Canvas
          scale={scale}
          style={{
            left: 540 - (CANVAS.w * scale) / 2,
            top: 260 + Math.sin(frame / 30) * 10,
            transform: `scale(${scale}) rotateY(${Math.sin(frame / 50) * 8}deg) rotateX(${6 - float * 6}deg)`,
            opacity: float,
          }}
        >
          {visual}
        </Canvas>
      </div>
      <GlassPanel
        t={t}
        style={{
          left: 90,
          right: 90,
          top: panelTop,
          height: panelH,
          opacity: panel,
          transform: `translateY(${(1 - panel) * 150}px)`,
        }}
      >
        {kicker && <Kicker text={kicker} align="center" />}
        <KineticText text={title} size={size} align="center" delay={8} stagger={3} />
      </GlassPanel>
    </>
  );
};

/* ---------------------------------------------------------------- sticker */

const Tape: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: 170,
      height: 54,
      background: alpha("#fff7d6", 0.75),
      transform: `rotate(${r}deg)`,
      boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
    }}
  />
);

/** Chunky retro type: solid fill, dark outline, hard offset shadow. */
const RetroTitle: React.FC<{ title: string; size: number; delay?: number; rotate?: number }> = ({ title, size, delay = 0, rotate = 2 }) => {
  const t = useTheme();
  const p = useSpring(delay, { damping: 9, stiffness: 140 });
  return (
    <div style={{ transform: `rotate(${rotate}deg) scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: Math.min(1, p * 2) }}>
      <KineticText
        text={title}
        size={size}
        align="center"
        delay={delay}
        stagger={3}
        style={{
          WebkitTextStroke: `${Math.max(3, size * 0.035)}px #3b0a2a`,
          paintOrder: "stroke fill",
          textShadow: `${size * 0.06}px ${size * 0.07}px 0 #3b0a2a`,
        }}
      />
    </div>
  );
};

const Sticker: React.FC<LayoutProps> = ({ title, kicker, subtitle, visual }) => {
  const t = useTheme();
  const bottom = useContentBottom();
  const card = useSpring(0, { damping: 10, stiffness: 120 });

  if (!visual) {
    const size = fitText(title, t, { maxWidth: 880, maxHeight: 680, max: 220 });
    return (
      <div style={{ position: "absolute", left: 100, width: 880, top: 300, height: bottom - 300, display: "flex", flexDirection: "column", justifyContent: "center", gap: 50 }}>
        {kicker && <Kicker text={kicker} align="center" />}
        <RetroTitle title={title} size={size} rotate={-3} />
        {subtitle && <BodyText text={subtitle} align="center" delay={16} size={44} color={t.text} />}
      </div>
    );
  }
  const titleH = 300;
  const cardTop = 300;
  const cardH = bottom - titleH - 30 - cardTop;
  const scale = Math.min(0.8, (cardH - 32) / CANVAS.h);
  const cardW = CANVAS.w * scale + 32;
  const size = fitText(title, t, { maxWidth: 900, maxHeight: titleH - 40, max: 140 });
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 540 - cardW / 2,
          top: cardTop,
          width: cardW,
          height: cardH,
          borderRadius: 34,
          border: "16px solid #ffffff",
          background: `linear-gradient(160deg, ${t.bg2}, #3b0a2a)`,
          boxShadow: "18px 20px 0 rgba(59, 10, 42, 0.55)",
          overflow: "hidden",
          transform: `rotate(${interpolate(card, [0, 1], [-18, -3])}deg) scale(${card})`,
        }}
      >
        <Canvas scale={scale} style={{ left: 0, top: (cardH - 32 - CANVAS.h * scale) / 2 }}>
          {visual}
        </Canvas>
      </div>
      <div style={{ transform: `scale(${card})` }}>
        <Tape x={540 - cardW / 2 - 40} y={cardTop - 10} r={-28} />
        <Tape x={540 + cardW / 2 - 120} y={cardTop + cardH - 50} r={-24} />
      </div>
      <div style={{ position: "absolute", left: 90, width: 900, top: bottom - titleH, height: titleH, display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
        {kicker && <Kicker text={kicker} align="center" delay={6} />}
        <RetroTitle title={title} size={size} delay={8} />
      </div>
    </>
  );
};

/* ----------------------------------------------------------------- window */

const WindowChrome: React.FC<{ name: string; children: React.ReactNode; style?: React.CSSProperties; delay?: number }> = ({ name, children, style, delay = 0 }) => {
  const t = useTheme();
  const p = useSpring(delay, { damping: 18, stiffness: 150 });
  return (
    <div
      style={{
        position: "absolute",
        borderRadius: 18,
        border: `2px solid ${alpha(t.primary, 0.45)}`,
        background: alpha("#020a05", 0.88),
        boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 40px ${alpha(t.primary, 0.12)}`,
        overflow: "hidden",
        opacity: p,
        transform: `translateY(${(1 - p) * 60}px) scale(${0.96 + 0.04 * p})`,
        ...style,
      }}
    >
      <div style={{ height: 58, display: "flex", alignItems: "center", gap: 12, padding: "0 24px", borderBottom: `2px solid ${alpha(t.primary, 0.2)}`, background: alpha(t.primary, 0.06) }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 18, height: 18, borderRadius: 99, background: c }} />
        ))}
        <div style={{ marginLeft: 16, fontFamily: t.mono, fontSize: 26, color: t.muted }}>{name}</div>
      </div>
      <div style={{ position: "relative", height: "calc(100% - 58px)" }}>{children}</div>
    </div>
  );
};

const Window: React.FC<LayoutProps> = ({ title, kicker, subtitle, visual }) => {
  const t = useTheme();
  const { index } = useSceneInfo();
  const bottom = useContentBottom();
  const prompt = (size: number) => (
    <div style={{ display: "flex", gap: "0.55em", alignItems: "flex-start" }}>
      <span style={{ fontFamily: t.mono, fontWeight: 800, fontSize: size, lineHeight: t.lineHeight, color: t.primary }}>$</span>
      <div style={{ flex: 1 }}>
        <KineticText text={title} size={size} motion="type" delay={4} />
      </div>
    </div>
  );

  if (!visual) {
    const size = fitText(title, t, { maxWidth: 820, maxHeight: 700, max: 130 });
    return (
      <WindowChrome name={`scene_${pad(index + 1)}.sh`} style={{ left: 50, right: 50, top: 260, height: bottom - 260 }}>
        <div style={{ position: "absolute", inset: 0, padding: "50px 46px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 36 }}>
          {kicker && <div style={{ fontFamily: t.mono, fontSize: 32, color: t.muted }}># {kicker}</div>}
          {prompt(size)}
          {subtitle && <div style={{ fontFamily: t.mono, fontSize: 36, color: t.muted }}>{subtitle}</div>}
        </div>
      </WindowChrome>
    );
  }
  const topH = 290;
  const previewTop = 260 + topH + 24;
  const previewH = bottom - previewTop;
  const scale = Math.min(0.86, (previewH - 58) / CANVAS.h);
  const size = fitText(title, t, { maxWidth: 840, maxHeight: topH - 58 - 60 - (kicker ? 44 : 0), max: 100 });
  return (
    <>
      <WindowChrome name={`scene_${pad(index + 1)}.sh`} style={{ left: 50, right: 50, top: 260, height: topH }}>
        <div style={{ position: "absolute", inset: 0, padding: "24px 40px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
          {kicker && <div style={{ fontFamily: t.mono, fontSize: 28, color: t.muted }}># {kicker}</div>}
          {prompt(size)}
        </div>
      </WindowChrome>
      <WindowChrome name="preview" delay={8} style={{ left: 50, right: 50, top: previewTop, height: previewH }}>
        <Canvas scale={scale} style={{ left: (980 - CANVAS.w * scale) / 2, top: (previewH - 58 - CANVAS.h * scale) / 2 }}>
          {visual}
        </Canvas>
      </WindowChrome>
    </>
  );
};

export const SceneLayout: React.FC<LayoutProps> = (props) => {
  const t = useTheme();
  switch (t.layout) {
    case "poster":
      return <Poster {...props} />;
    case "editorial":
      return <Editorial {...props} />;
    case "glass":
      return <Glass {...props} />;
    case "sticker":
      return <Sticker {...props} />;
    case "window":
      return <Window {...props} />;
    case "stage":
    default:
      return <Stage {...props} />;
  }
};

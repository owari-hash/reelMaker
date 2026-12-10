import React from "react";
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useTheme } from "../context";
import { Glyph } from "../glyphs";
import { alpha, type Theme } from "../themes";
import type { ChargeScene, ConnectScene, DriveScene, IconName, IconScene, MapScene, PillarsScene, StatusScene } from "../types";
import { IconBadge } from "./layout";
import { SceneLayout } from "./SceneLayout";

/**
 * Illustrated scenes: one short label up top, a big animated picture below.
 * The subtitles carry the full sentence, so the screen only needs the idea.
 */

/** Visuals draw on the layout's 1080x900 canvas (see SceneLayout). */
const CW = 1080;
const CH = 900;
const CY = CH / 2;

const popAt = (frame: number, fps: number, start: number, damping = 12) =>
  spring({ frame: frame - start, fps, config: { damping, stiffness: 160 } });

/* ---------------------------------------------------------------- connect */

const DEFAULT_NODES: { icon: IconName; label?: string }[] = [
  { icon: "code" },
  { icon: "globe" },
  { icon: "card" },
  { icon: "car" },
  { icon: "wallet" },
  { icon: "map" },
];

/** Partners (nodes) wire into a central hub; energy pulses travel the links. */
export const Connect: React.FC<{ scene: ConnectScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nodes = (scene.nodes?.length ? scene.nodes : DEFAULT_NODES).slice(0, 8);
  const cx = 540;
  const cy = CY;
  const R = 330;
  const hub = popAt(frame, fps, 0, 10);
  const spin = frame * 0.6;

  const pos = nodes.map((_, i) => {
    const a = -Math.PI / 2 + (i / nodes.length) * Math.PI * 2 + Math.sin(frame / 60) * 0.03;
    return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R * 0.92 };
  });

  const visual = (
    <>
      <svg width={CW} height={CH} style={{ position: "absolute", inset: 0 }}>
        {pos.map((p, i) => {
          const start = 10 + i * 6;
          const len = Math.hypot(p.x - cx, p.y - cy);
          const draw = interpolate(frame, [start, start + 16], [len, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <g key={i}>
              <line x1={p.x} y1={p.y} x2={cx} y2={cy} stroke={alpha(t.primary, 0.18)} strokeWidth={14} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={draw} />
              <line x1={p.x} y1={p.y} x2={cx} y2={cy} stroke={t.primary} strokeWidth={4} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={draw} />
              {/* pulses flowing into the hub */}
              {frame > start + 16 &&
                [0, 0.5].map((o) => {
                  const k = (((frame - start - 16) / 34 + o + i * 0.13) % 1 + 1) % 1;
                  return (
                    <circle
                      key={o}
                      cx={p.x + (cx - p.x) * k}
                      cy={p.y + (cy - p.y) * k}
                      r={9}
                      fill={t.accent}
                      opacity={Math.sin(k * Math.PI)}
                      style={t.glow ? { filter: `drop-shadow(0 0 10px ${t.accent})` } : undefined}
                    />
                  );
                })}
            </g>
          );
        })}
        {/* rotating dashed rings around the hub */}
        <circle cx={cx} cy={cy} r={170} fill="none" stroke={alpha(t.primary, 0.5)} strokeWidth={3} strokeDasharray="10 18" transform={`rotate(${spin} ${cx} ${cy})`} opacity={hub} />
        <circle cx={cx} cy={cy} r={205} fill="none" stroke={alpha(t.accent, 0.3)} strokeWidth={2} strokeDasharray="4 22" transform={`rotate(${-spin * 0.7} ${cx} ${cy})`} opacity={hub} />
      </svg>

      {/* hub */}
      <div style={{ position: "absolute", left: cx - 120, top: cy - 120, width: 240, height: 240, transform: `scale(${hub})` }}>
        {[0, 1].map((i) => {
          const r = ((frame + i * 20) % 40) / 40;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: t.radius === 0 ? 0 : "50%",
                border: `4px solid ${t.primary}`,
                transform: `scale(${1 + r * 0.8})`,
                opacity: (1 - r) * 0.6,
              }}
            />
          );
        })}
        <div
          style={{
            width: 240,
            height: 240,
            borderRadius: t.radius === 0 ? 0 : "50%",
            background: `radial-gradient(circle at 35% 30%, ${t.accent}, ${t.primary})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: t.glow ? `0 0 90px ${alpha(t.primary, 0.7)}` : `0 30px 60px ${alpha("#000000", 0.25)}`,
          }}
        >
          <Glyph name={scene.center ?? "bolt"} size={130} color={t.onPrimary} />
        </div>
      </div>

      {/* partner nodes */}
      {nodes.map((n, i) => {
        const p = pos[i];
        const s = popAt(frame, fps, 4 + i * 6);
        const bob = Math.sin((frame + i * 17) / 22) * 6;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: p.x - 78,
              top: p.y - 78 + bob,
              width: 156,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
              transform: `scale(${s})`,
            }}
          >
            <div
              style={{
                width: 156,
                height: 156,
                borderRadius: t.radius === 0 ? 0 : 48,
                background: t.name === "bold" ? "#0a0a0a" : t.dark ? t.bg2 : "#ffffff",
                border: `3px solid ${alpha(t.primary, 0.6)}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: t.dark ? "0 20px 50px rgba(0,0,0,0.45)" : "0 18px 40px rgba(10,40,25,0.12)",
              }}
            >
              <Glyph name={n.icon} size={78} color={t.primary} />
            </div>
            {n.label && (
              <div style={{ fontFamily: t.body, fontWeight: 800, fontSize: 30, color: t.text, whiteSpace: "nowrap", textShadow: t.dark ? "0 2px 12px rgba(0,0,0,0.8)" : undefined }}>
                {n.label}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
  return <SceneLayout title={scene.title} kicker={scene.kicker} visual={visual} />;
};

/* ------------------------------------------------------------------- icon */

export const IconHero: React.FC<{ scene: IconScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const orbit = (scene.orbit?.length ? scene.orbit : (["pin", "bolt", "wallet", "clock"] as IconName[])).slice(0, 6);
  const cx = 540;
  const cy = CY;
  const hero = popAt(frame, fps, 0, 9);
  const float = Math.sin(frame / 18) * 14;

  const items = orbit.map((icon, i) => {
    const a = (i / orbit.length) * Math.PI * 2 + frame * 0.025;
    const depth = (Math.sin(a) + 1) / 2; // 0 back .. 1 front
    return { icon, x: cx + Math.cos(a) * 380, y: cy + Math.sin(a) * 150, depth, i };
  });
  const badge = (it: (typeof items)[number]) => {
    const s = popAt(frame, fps, 10 + it.i * 5);
    const size = 120 * (0.7 + 0.45 * it.depth);
    return (
      <div
        key={it.i}
        style={{
          position: "absolute",
          left: it.x - size / 2,
          top: it.y - size / 2,
          width: size,
          height: size,
          borderRadius: t.radius === 0 ? 0 : size * 0.3,
          background: t.name === "bold" ? "#0a0a0a" : t.dark ? t.bg2 : "#ffffff",
          border: `3px solid ${alpha(t.primary, 0.3 + 0.5 * it.depth)}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: s * (0.45 + 0.55 * it.depth),
          transform: `scale(${s})`,
          filter: it.depth < 0.35 ? "blur(2px)" : undefined,
        }}
      >
        <Glyph name={it.icon} size={size * 0.5} color={t.primary} />
      </div>
    );
  };

  const visual = (
    <>
      {/* orbit path */}
      <svg width={CW} height={CH} style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={cx} cy={cy} rx={380} ry={150} fill="none" stroke={alpha(t.primary, 0.25)} strokeWidth={3} strokeDasharray="6 14" opacity={hero} />
      </svg>
      {items.filter((it) => it.depth < 0.5).map(badge)}
      <div
        style={{
          position: "absolute",
          left: cx - 170,
          top: cy - 170 + float,
          transform: `scale(${hero}) rotate(${interpolate(hero, [0, 1], [-30, 0])}deg)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -80,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${alpha(t.primary, t.dark ? 0.55 : 0.3)} 0%, transparent 70%)`,
            filter: "blur(20px)",
          }}
        />
        <IconBadge name={scene.icon} size={340} pulse />
      </div>
      {items.filter((it) => it.depth >= 0.5).map(badge)}
      {/* sparkles */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = random(`sp${i}`) * Math.PI * 2;
        const life = ((frame + random(`spo${i}`) * 60) % 60) / 60;
        const d = 200 + life * 260;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx + Math.cos(a) * d,
              top: cy + Math.sin(a) * d * 0.7,
              opacity: Math.sin(life * Math.PI) * hero,
              transform: `scale(${0.5 + life}) rotate(${life * 90}deg)`,
            }}
          >
            <Glyph name="spark" size={30} color={t.accent} />
          </div>
        );
      })}
    </>
  );
  return <SceneLayout title={scene.title} kicker={scene.kicker} visual={visual} />;
};

/* -------------------------------------------------------------------- map */

const MAP = { w: 936, h: CH } as const;
const ROADS: string[] = [
  "M0 140 H936",
  "M0 380 H936",
  "M0 640 H936",
  "M0 820 H936",
  "M160 0 V1000",
  "M470 0 V1000",
  "M770 0 V1000",
  "M0 920 L936 180",
];
const USER = { x: 160, y: 640 };
const STATIONS = [
  { x: 470, y: 380, nearest: true },
  { x: 770, y: 140 },
  { x: 770, y: 820 },
  { x: 900, y: 380 },
  { x: 160, y: 140 },
];
const ROUTE = "M160 640 V380 H470";
const ROUTE_LEN = 260 + 310;

const Pin: React.FC<{ t: Theme; hot: boolean; size: number }> = ({ t, hot, size }) => (
  <svg width={size} height={size * 1.33} viewBox="0 0 48 64" style={{ display: "block", overflow: "visible" }}>
    <path
      d="M24 0C10.7 0 0 10.7 0 24c0 17 24 40 24 40s24-23 24-40C48 10.7 37.3 0 24 0z"
      fill={hot ? t.accent : t.primary}
      stroke={t.dark ? "#ffffff" : "#ffffff"}
      strokeWidth={3}
      style={hot && t.glow ? { filter: `drop-shadow(0 0 12px ${t.accent})` } : undefined}
    />
    <path d="M26 10 16 27h7l-2 14 11-18h-7l1-13z" fill={hot ? t.onPrimary : t.onPrimary} />
  </svg>
);

export const MapScene_: React.FC<{ scene: MapScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const card = popAt(frame, fps, 0, 16);
  const pinsAt = 12;
  const routeStart = pinsAt + STATIONS.length * 5 + 6;
  const route = interpolate(frame, [routeStart, routeStart + 24], [ROUTE_LEN, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const found = frame > routeStart + 24;
  const zoom = interpolate(frame, [routeStart, durationInFrames], [1, 1.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mapTop = 0;
  const mapH = MAP.h;
  const near = STATIONS[0];

  const roadColor = t.dark ? alpha(t.text, 0.09) : "#dfe6e1";
  const roadLine = t.dark ? alpha(t.text, 0.05) : "#ffffff";
  const cardBg = t.name === "bold" ? "#0a0a0a" : t.dark ? alpha(t.bg2, 0.92) : "#f9fbfa";

  const visual = (
    <>
      <div
        style={{
          position: "absolute",
          left: (CW - MAP.w) / 2,
          top: mapTop,
          width: MAP.w,
          height: mapH,
          borderRadius: t.radius,
          overflow: "hidden",
          background: cardBg,
          border: `2px solid ${t.surfaceBorder}`,
          boxShadow: t.dark ? "0 40px 90px rgba(0,0,0,0.5)" : "0 30px 70px rgba(10,40,25,0.12)",
          opacity: card,
          transform: `translateY(${(1 - card) * 120}px) scale(${0.9 + 0.1 * card})`,
        }}
      >
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: `${near.x}px ${near.y}px` }}>
          <svg width={MAP.w} height={MAP.h} style={{ position: "absolute", inset: 0 }}>
            <ellipse cx={640} cy={760} rx={150} ry={90} fill={alpha(t.dark ? t.primary : "#86efac", t.dark ? 0.1 : 0.35)} />
            <ellipse cx={300} cy={250} rx={90} ry={60} fill={alpha(t.dark ? t.primary : "#86efac", t.dark ? 0.08 : 0.3)} />
            <path d="M0 520 C 200 470, 380 560, 560 520 S 860 460, 936 500" fill="none" stroke={t.dark ? alpha("#38bdf8", 0.18) : "#bae6fd"} strokeWidth={26} />
            {ROADS.map((d, i) => (
              <g key={i}>
                <path d={d} stroke={roadColor} strokeWidth={30} fill="none" />
                <path d={d} stroke={roadLine} strokeWidth={3} strokeDasharray="14 16" fill="none" />
              </g>
            ))}
            {/* route to the nearest station */}
            <path d={ROUTE} fill="none" stroke={alpha(t.accent, 0.35)} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ROUTE_LEN} strokeDashoffset={route} />
            <path d={ROUTE} fill="none" stroke={t.accent} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ROUTE_LEN} strokeDashoffset={route} style={t.glow ? { filter: `drop-shadow(0 0 10px ${t.accent})` } : undefined} />
          </svg>

          {/* you are here */}
          {(() => {
            const s = popAt(frame, fps, 6);
            const ring = (frame % 36) / 36;
            return (
              <div style={{ position: "absolute", left: USER.x - 26, top: USER.y - 26, width: 52, height: 52, transform: `scale(${s})` }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: alpha("#3b82f6", 0.35), transform: `scale(${1 + ring * 2.2})`, opacity: 1 - ring }} />
                <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: "#3b82f6", border: "7px solid #fff", boxShadow: "0 6px 20px rgba(0,0,0,0.35)" }} />
              </div>
            );
          })()}

          {STATIONS.map((st, i) => {
            const s = popAt(frame, fps, pinsAt + i * 5, 9);
            const hot = !!st.nearest && found;
            const dim = found && !st.nearest ? 0.45 : 1;
            const bounce = hot ? Math.abs(Math.sin(frame / 7)) * -14 : 0;
            const size = hot ? 84 : 64;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: st.x - size / 2,
                  top: st.y - size * 1.33 + bounce,
                  transform: `scale(${s})`,
                  transformOrigin: "50% 100%",
                  opacity: dim,
                }}
              >
                <Pin t={t} hot={hot} size={size} />
              </div>
            );
          })}

          {scene.badge &&
            (() => {
              const s = popAt(frame, fps, routeStart + 22, 10);
              return (
                <div
                  style={{
                    position: "absolute",
                    left: near.x + 54,
                    top: near.y - 150,
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "16px 24px",
                    borderRadius: t.radius === 0 ? 0 : 999,
                    background: t.accent,
                    color: t.onPrimary,
                    fontFamily: t.body,
                    fontWeight: 900,
                    fontSize: 36,
                    whiteSpace: "nowrap",
                    boxShadow: "0 16px 40px rgba(0,0,0,0.3)",
                    transform: `scale(${s})`,
                    transformOrigin: "left bottom",
                  }}
                >
                  <Glyph name="bolt" size={36} color={t.onPrimary} />
                  {scene.badge}
                </div>
              );
            })()}
        </div>
      </div>
    </>
  );
  return <SceneLayout title={scene.title} kicker={scene.kicker} visual={visual} />;
};

/* ----------------------------------------------------------------- charge */

/** Battery ring fills while a plug connects and energy pulses run up the cable. */
export const Charge: React.FC<{ scene: ChargeScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const target = scene.percent ?? 100;
  const cx = 600;
  const cy = CY - 20;
  const R = 270;
  const ring = popAt(frame, fps, 0, 14);
  const plugIn = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 90 } });
  const chargeStart = 22;
  const fill = interpolate(frame, [chargeStart, Math.max(chargeStart + 20, durationInFrames - 10)], [0.12, target / 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const charging = frame > chargeStart;
  const circ = 2 * Math.PI * R;
  const pct = Math.round(fill * 100);
  // Plug sits at the lower left; the cable curves into the ring's left edge.
  const plug = { x: interpolate(plugIn, [0, 1], [-260, 90]), y: CH - 150 };
  const entry = { x: cx - R - 6, y: cy + 60 };
  const cable = `M${plug.x + 70} ${plug.y} C ${plug.x + 260} ${plug.y}, ${entry.x - 160} ${entry.y + 120}, ${entry.x} ${entry.y}`;
  const bez = (u: number) => {
    const p0 = { x: plug.x + 70, y: plug.y };
    const p1 = { x: plug.x + 260, y: plug.y };
    const p2 = { x: entry.x - 160, y: entry.y + 120 };
    const m = 1 - u;
    return {
      x: m * m * m * p0.x + 3 * m * m * u * p1.x + 3 * m * u * u * p2.x + u * u * u * entry.x,
      y: m * m * m * p0.y + 3 * m * m * u * p1.y + 3 * m * u * u * p2.y + u * u * u * entry.y,
    };
  };
  const pulse = charging ? 1 + Math.sin(frame / 5) * 0.04 : 1;

  const visual = (
    <>
      <svg width={CW} height={CH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="chargeArc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={t.primary} />
            <stop offset="100%" stopColor={t.accent} />
          </linearGradient>
        </defs>
        {/* glow */}
        <circle cx={cx} cy={cy} r={R + 60} fill={alpha(t.primary, t.dark ? 0.12 : 0.07)} opacity={ring} />
        {/* tick ring */}
        {Array.from({ length: 48 }, (_, i) => {
          const a = (i / 48) * Math.PI * 2 - Math.PI / 2;
          const on = i / 48 <= fill;
          return (
            <line
              key={i}
              x1={cx + Math.cos(a) * (R + 34)}
              y1={cy + Math.sin(a) * (R + 34)}
              x2={cx + Math.cos(a) * (R + (i % 4 === 0 ? 58 : 48))}
              y2={cy + Math.sin(a) * (R + (i % 4 === 0 ? 58 : 48))}
              stroke={on ? t.primary : alpha(t.text, 0.15)}
              strokeWidth={i % 4 === 0 ? 6 : 4}
              strokeLinecap="round"
              opacity={ring}
            />
          );
        })}
        {/* track + progress arc */}
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={alpha(t.text, 0.1)} strokeWidth={44} opacity={ring} />
        <circle
          cx={cx}
          cy={cy}
          r={R}
          fill="none"
          stroke="url(#chargeArc)"
          strokeWidth={44}
          strokeLinecap="round"
          strokeDasharray={`${circ * fill} ${circ}`}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={t.glow ? { filter: `drop-shadow(0 0 18px ${alpha(t.primary, 0.8)})` } : undefined}
          opacity={ring}
        />
        {/* cable + energy */}
        <path d={cable} fill="none" stroke={t.dark ? "#0b0f0d" : "#1d2a23"} strokeWidth={18} strokeLinecap="round" />
        <path d={cable} fill="none" stroke={alpha(t.primary, 0.85)} strokeWidth={5} strokeLinecap="round" />
        {charging &&
          [0, 0.25, 0.5, 0.75].map((o) => {
            const k = ((frame - chargeStart) / 26 + o) % 1;
            const pt = bez(k);
            return <circle key={o} cx={pt.x} cy={pt.y} r={11} fill={t.accent} style={{ filter: `drop-shadow(0 0 10px ${t.accent})` }} />;
          })}
      </svg>
      {/* plug head */}
      <div
        style={{
          position: "absolute",
          left: plug.x - 70,
          top: plug.y - 70,
          width: 140,
          height: 140,
          borderRadius: t.radius === 0 ? 0 : 40,
          background: t.primary,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: t.glow ? `0 0 50px ${alpha(t.primary, 0.6)}` : "0 20px 40px rgba(0,0,0,0.25)",
          transform: `rotate(${interpolate(plugIn, [0, 1], [-40, 0])}deg)`,
        }}
      >
        <Glyph name="plug" size={80} color={t.onPrimary} />
      </div>
      {/* centre: bolt + percentage */}
      <div
        style={{
          position: "absolute",
          left: cx - 200,
          top: cy - 170,
          width: 400,
          height: 340,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${ring * pulse})`,
        }}
      >
        <Glyph name="bolt" size={110} color={t.accent} />
        <div style={{ fontFamily: t.display, fontWeight: 900, fontSize: 150, lineHeight: 1, color: t.text, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.04em" }}>
          {pct}
          <span style={{ fontSize: 70, color: t.primary }}>%</span>
        </div>
      </div>
    </>
  );
  return <SceneLayout title={scene.title} kicker={scene.kicker} visual={visual} />;
};


/* ----------------------------------------------------------------- status */

export const Status: React.FC<{ scene: StatusScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = scene.rows.slice(0, 4);
  const card = popAt(frame, fps, 0, 16);
  const rowH = 168;
  const cardW = 900;
  const cardH = rows.length * rowH + 140;
  const panelBg = t.name === "bold" ? "#0a0a0a" : t.dark ? alpha(t.bg2, 0.9) : "#ffffff";

  const visual = (
    <div
      style={{
        position: "absolute",
        left: (CW - cardW) / 2,
        top: (CH - cardH) / 2,
        width: cardW,
        height: cardH,
        borderRadius: t.radius,
        background: panelBg,
        border: `2px solid ${t.surfaceBorder}`,
        boxShadow: t.dark ? "0 40px 90px rgba(0,0,0,0.5)" : "0 30px 70px rgba(10,40,25,0.12)",
        padding: "34px 44px",
        opacity: card,
        transform: `translateY(${(1 - card) * 100}px) scale(${0.92 + 0.08 * card})`,
      }}
    >
      {/* header: live dot */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, height: 60 }}>
        <div style={{ position: "relative", width: 22, height: 22 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: "#22c55e", transform: `scale(${1 + ((frame % 30) / 30) * 1.6})`, opacity: 1 - (frame % 30) / 30 }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: "#22c55e" }} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 70 + i * 30, height: 14, borderRadius: 7, background: alpha(t.text, 0.12) }} />
          ))}
        </div>
      </div>
      {rows.map((r, i) => {
        const p = popAt(frame, fps, 10 + i * 9, 13);
        const sweep = interpolate(frame, [12 + i * 9, 30 + i * 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div
            key={i}
            style={{
              height: rowH,
              display: "flex",
              alignItems: "center",
              gap: 30,
              borderTop: `2px solid ${alpha(t.text, 0.08)}`,
              opacity: p,
              transform: `translateX(${(1 - p) * 80}px)`,
            }}
          >
            <IconBadge name={r.icon ?? "bolt"} size={104} />
            <div style={{ flex: 1, fontFamily: t.body, fontWeight: 700, fontSize: 44, color: t.muted }}>{r.label}</div>
            <div style={{ position: "relative", fontFamily: t.display, fontWeight: Math.min(800, t.displayWeight), fontSize: 64, color: t.name === "bold" ? t.accent : t.text, whiteSpace: "nowrap" }}>
              {r.value}
              <div style={{ position: "absolute", left: 0, right: 0, bottom: -6, height: 6, borderRadius: 3, background: t.primary, transform: `scaleX(${sweep})`, transformOrigin: "left" }} />
            </div>
            {r.live && <div style={{ width: 18, height: 18, borderRadius: 99, background: "#22c55e", boxShadow: "0 0 16px #22c55e", opacity: 0.5 + 0.5 * Math.abs(Math.sin(frame / 8)) }} />}
          </div>
        );
      })}
    </div>
  );
  return <SceneLayout title={scene.title} kicker={scene.kicker} visual={visual} />;
};

/* ---------------------------------------------------------------- pillars */

export const Pillars: React.FC<{ scene: PillarsScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const items = scene.items.slice(0, 4);
  const n = items.length;
  const gap = 34;
  const tileH = Math.min(250, (CH - gap * (n - 1)) / n);
  const top0 = (CH - (tileH * n + gap * (n - 1))) / 2;
  // Land times: explicit `at`, else spread over the first 60% of the scene.
  const lands = items.map((it, i) => (it.at !== undefined ? Math.round(it.at * fps) : Math.round(6 + (i * durationInFrames * 0.6) / Math.max(1, n))));
  const tileBg = t.name === "bold" ? "#0a0a0a" : t.dark ? alpha(t.bg2, 0.92) : "#ffffff";
  const badge = tileH * 0.62;
  const lineX = 60 + 40 + badge / 2;
  const lastLand = lands[n - 1];
  const line = interpolate(frame, [lands[0], lastLand + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const visual = (
    <>
      {/* spine connecting the badges */}
      <div style={{ position: "absolute", left: lineX - 5, top: top0 + tileH / 2, width: 10, height: (tileH + gap) * (n - 1), borderRadius: 5, background: alpha(t.text, 0.1) }}>
        <div style={{ width: "100%", height: `${line * 100}%`, borderRadius: 5, background: `linear-gradient(${t.primary}, ${t.accent})`, boxShadow: t.glow ? `0 0 18px ${t.primary}` : undefined }} />
      </div>
      {items.map((it, i) => {
        const p = popAt(frame, fps, lands[i], 11);
        const done = i < n - 1 && frame >= lands[i + 1];
        const active = frame >= lands[i] && !done;
        const y = top0 + i * (tileH + gap);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 60,
              top: y,
              width: CW - 120,
              height: tileH,
              borderRadius: t.radius === 0 ? 0 : tileH * 0.3,
              background: active && t.name === "bold" ? t.accent : tileBg,
              border: t.name === "bold" ? "none" : `3px solid ${active ? t.primary : alpha(t.primary, 0.25)}`,
              boxShadow: active
                ? t.glow
                  ? `0 0 60px ${alpha(t.primary, 0.45)}, 0 30px 70px rgba(0,0,0,0.4)`
                  : "0 30px 70px rgba(10,40,25,0.16)"
                : t.dark
                  ? "0 20px 50px rgba(0,0,0,0.35)"
                  : "0 14px 34px rgba(10,40,25,0.08)",
              display: "flex",
              alignItems: "center",
              gap: 40,
              padding: "0 40px",
              opacity: p * (done ? 0.75 : 1),
              transform: `translateX(${(1 - p) * 700}px) scale(${active ? 1.03 : 0.97})`,
              transformOrigin: "left center",
            }}
          >
            <div
              style={{
                width: badge,
                height: badge,
                flexShrink: 0,
                borderRadius: t.radius === 0 ? 0 : badge * 0.3,
                background: active && t.name === "bold" ? t.onPrimary : t.primary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: active && t.glow ? `0 0 40px ${alpha(t.primary, 0.7)}` : undefined,
                transform: `rotate(${interpolate(p, [0, 1], [-30, 0])}deg)`,
              }}
            >
              <Glyph name={done ? "check" : it.icon} size={badge * 0.52} color={active && t.name === "bold" ? t.accent : t.onPrimary} strokeWidth={done ? 3 : 2.2} />
            </div>
            <div
              style={{
                fontFamily: t.display,
                fontWeight: Math.min(800, t.displayWeight),
                fontSize: tileH * 0.32,
                lineHeight: 1.05,
                letterSpacing: t.letterSpacing,
                textTransform: t.uppercase ? "uppercase" : "none",
                color: active && t.name === "bold" ? t.onPrimary : t.text,
              }}
            >
              {it.text}
            </div>
          </div>
        );
      })}
    </>
  );
  return <SceneLayout title={scene.title} kicker={scene.kicker} visual={visual} />;
};

/* ------------------------------------------------------------------ drive */

/**
 * First-person road rushing toward the viewer, charge pins lining both sides:
 * "charge anywhere you go", without drawing a car.
 */
export const Drive: React.FC<{ scene: DriveScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = popAt(frame, fps, 0, 18);
  const hx = 540;
  const hy = 230; // horizon
  const by = CH + 40; // bottom of road
  const halfTop = 18;
  const halfBottom = 620;
  const roadHalf = (y: number) => halfTop + ((y - hy) / (by - hy)) * (halfBottom - halfTop);
  // depth u in [0,1): 0 at horizon, 1 at the viewer; perspective spacing via u^2.
  const at = (u: number) => hy + u * u * (by - hy);
  const speed = 0.018;
  const badgeP = popAt(frame, fps, 14, 10);

  const pins = Array.from({ length: 8 }, (_, i) => {
    const u = ((i / 8 + frame * speed) % 1 + 1) % 1;
    const y = at(u);
    const side = i % 2 === 0 ? -1 : 1;
    const x = hx + side * (roadHalf(y) + 30 + u * 140);
    const size = 24 + u * u * 190;
    return { u, x, y, size, side, i };
  }).sort((a, b) => a.u - b.u);

  const visual = (
    <>
      <svg width={CW} height={CH} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <defs>
          <linearGradient id="roadFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.dark ? alpha("#000000", 0.0) : alpha("#000000", 0.0)} />
            <stop offset="100%" stopColor={t.dark ? alpha("#000000", 0.55) : alpha("#1d2a23", 0.16)} />
          </linearGradient>
          <radialGradient id="sunGlow">
            <stop offset="0%" stopColor={alpha(t.accent, 0.9)} />
            <stop offset="100%" stopColor={alpha(t.accent, 0)} />
          </radialGradient>
        </defs>
        {/* horizon sun */}
        <circle cx={hx} cy={hy} r={260} fill="url(#sunGlow)" opacity={0.55 * enter} />
        <line x1={0} y1={hy} x2={CW} y2={hy} stroke={alpha(t.text, 0.2)} strokeWidth={2} />
        {/* ground grid: converging rails + crossbars moving with the road */}
        {Array.from({ length: 14 }, (_, i) => {
          const k = (i - 6.5) / 6.5;
          return <line key={`r${i}`} x1={hx + k * 60} y1={hy} x2={hx + k * 1900} y2={by} stroke={alpha(t.primary, 0.14)} strokeWidth={2} />;
        })}
        {Array.from({ length: 12 }, (_, i) => {
          const u = ((i / 12 + frame * speed) % 1 + 1) % 1;
          const y = at(u);
          return <line key={`c${i}`} x1={0} y1={y} x2={CW} y2={y} stroke={alpha(t.primary, 0.05 + 0.18 * u)} strokeWidth={1 + u * 3} />;
        })}
        {/* road */}
        <path d={`M${hx - halfTop} ${hy} L${hx + halfTop} ${hy} L${hx + halfBottom} ${by} L${hx - halfBottom} ${by} Z`} fill="url(#roadFade)" />
        <path d={`M${hx - halfTop} ${hy} L${hx - halfBottom} ${by}`} stroke={t.primary} strokeWidth={5} opacity={0.8} />
        <path d={`M${hx + halfTop} ${hy} L${hx + halfBottom} ${by}`} stroke={t.primary} strokeWidth={5} opacity={0.8} />
        {/* centre dashes rushing toward us */}
        {Array.from({ length: 10 }, (_, i) => {
          const u0 = ((i / 10 + frame * speed) % 1 + 1) % 1;
          const u1 = Math.min(1, u0 + 0.035);
          const y0 = at(u0);
          const y1 = at(u1);
          const w0 = 2 + u0 * 18;
          const w1 = 2 + u1 * 18;
          return <path key={i} d={`M${hx - w0} ${y0} L${hx + w0} ${y0} L${hx + w1} ${y1} L${hx - w1} ${y1} Z`} fill={t.accent} opacity={0.35 + 0.65 * u0} />;
        })}
        {/* speed streaks at the edges */}
        {Array.from({ length: 8 }, (_, i) => {
          const u = ((i / 8 + frame * speed * 1.6 + 0.05) % 1 + 1) % 1;
          const side = i % 2 === 0 ? -1 : 1;
          const y = at(u);
          const x0 = hx + side * (roadHalf(y) + 260 * u);
          const len = 40 + u * 260;
          return <line key={i} x1={x0} y1={y} x2={x0 + side * len * 0.6} y2={y + len} stroke={alpha(t.primary, 0.5 * u)} strokeWidth={2 + u * 4} strokeLinecap="round" />;
        })}
        {/* charge pins passing by */}
        {pins.map((p) => (
          <g key={p.i} transform={`translate(${p.x - p.size / 2}, ${p.y - p.size * 1.33}) scale(${p.size / 48})`} opacity={Math.min(1, p.u * 4) * enter}>
            <path d="M24 0C10.7 0 0 10.7 0 24c0 17 24 40 24 40s24-23 24-40C48 10.7 37.3 0 24 0z" fill={p.i % 3 === 0 ? t.accent : t.primary} />
            <path d="M26 10 16 27h7l-2 14 11-18h-7l1-13z" fill={t.onPrimary} />
          </g>
        ))}
      </svg>
      {scene.badge && (
        <div
          style={{
            position: "absolute",
            left: hx,
            top: 60,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "16px 30px",
            borderRadius: t.radius === 0 ? 0 : 999,
            background: t.accent,
            color: t.onPrimary,
            fontFamily: t.body,
            fontWeight: 900,
            fontSize: 48,
            boxShadow: t.glow ? `0 0 40px ${alpha(t.accent, 0.6)}` : "0 16px 40px rgba(0,0,0,0.25)",
            transform: `translateX(-50%) scale(${badgeP})`,
          }}
        >
          <Glyph name="battery" size={50} color={t.onPrimary} />
          {scene.badge}
        </div>
      )}
    </>
  );
  return <SceneLayout title={scene.title} kicker={scene.kicker} visual={visual} />;
};

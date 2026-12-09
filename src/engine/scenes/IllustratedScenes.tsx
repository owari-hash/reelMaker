import React from "react";
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useTheme } from "../context";
import { Glyph } from "../glyphs";
import { alpha, type Theme } from "../themes";
import type { ChargeScene, ConnectScene, IconName, IconScene, MapScene, StatusScene } from "../types";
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

const CAR_BODY =
  "M30 170 L30 128 Q30 108 52 102 L150 88 L222 40 Q236 30 258 30 L405 30 Q432 30 452 48 L505 96 L560 106 Q588 112 588 140 L588 170 Q588 178 580 178 L520 178 A52 52 0 0 0 416 178 L204 178 A52 52 0 0 0 100 178 L38 178 Q30 178 30 170 Z";
const CAR_WIN_1 = "M178 92 L236 50 Q246 44 260 44 L318 44 L318 92 Z";
const CAR_WIN_2 = "M334 44 L402 44 Q422 44 436 58 L470 92 L334 92 Z";

const Wheel: React.FC<{ cx: number; cy: number; rot: number; t: Theme }> = ({ cx, cy, rot, t }) => (
  <g transform={`rotate(${rot} ${cx} ${cy})`}>
    <circle cx={cx} cy={cy} r={44} fill="#111" />
    <circle cx={cx} cy={cy} r={26} fill={t.dark ? "#cfd8dc" : "#9aa5ab"} />
    {[0, 72, 144, 216, 288].map((a) => (
      <line
        key={a}
        x1={cx}
        y1={cy}
        x2={cx + Math.cos((a * Math.PI) / 180) * 24}
        y2={cy + Math.sin((a * Math.PI) / 180) * 24}
        stroke="#333"
        strokeWidth={5}
        strokeLinecap="round"
      />
    ))}
    <circle cx={cx} cy={cy} r={7} fill="#333" />
  </g>
);

export const Charge: React.FC<{ scene: ChargeScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const target = scene.percent ?? 100;

  // Car drives in, settles; cable connects; battery fills.
  const drive = spring({ frame: frame - 2, fps, config: { damping: 18, stiffness: 60, mass: 1.2 } });
  const S = 1.25; // car scale
  const carX = interpolate(drive, [0, 1], [-900, 30]);
  const wheelRot = interpolate(drive, [0, 1], [-720, 0]);
  const plugAt = 24;
  const cable = interpolate(frame, [plugAt, plugAt + 14], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chargeStart = plugAt + 16;
  const fill = interpolate(frame, [chargeStart, Math.max(chargeStart + 20, durationInFrames - 12)], [0.18, target / 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const charging = frame > chargeStart;
  const ground = CH - 100;
  const carY = ground - 225 * S;
  const port = { x: carX + 545 * S, y: carY + 112 * S };
  const post = { x: 860, y: ground - 460, w: 130, h: 460 };
  const cableFrom = { x: post.x, y: post.y + 200 };
  const cablePath = `M${cableFrom.x} ${cableFrom.y} C ${cableFrom.x - 120} ${cableFrom.y + 40}, ${port.x + 110} ${port.y + 160}, ${port.x} ${port.y}`;
  const cableLen = 420;
  const body = t.dark ? "#eef2f3" : "#1d2a23";
  const glass = t.dark ? "#1b2a33" : "#a9c4cf";

  const meterW = 720;
  const meterTop = 20;
  const pct = Math.round(fill * 100);

  const visual = (
    <>

      {/* battery meter */}
      <div style={{ position: "absolute", left: 540 - meterW / 2, top: meterTop, width: meterW, display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ position: "relative", flex: 1, height: 130, borderRadius: t.radius === 0 ? 0 : 30, border: `6px solid ${t.text}`, padding: 10 }}>
          <div
            style={{
              height: "100%",
              width: `${fill * 100}%`,
              borderRadius: t.radius === 0 ? 0 : 18,
              background: `linear-gradient(90deg, ${t.primary}, ${t.accent})`,
              boxShadow: t.glow ? `0 0 40px ${alpha(t.primary, 0.7)}` : undefined,
              position: "relative",
              overflow: "hidden",
            }}
          >
            {charging && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: `repeating-linear-gradient(110deg, transparent 0 30px, ${alpha("#ffffff", 0.25)} 30px 50px)`,
                  transform: `translateX(${(frame * 4) % 80}px)`,
                }}
              />
            )}
          </div>
          <div style={{ position: "absolute", right: -22, top: 30, width: 14, height: 38, borderRadius: 6, background: t.text }} />
        </div>
        <div style={{ fontFamily: t.display, fontWeight: 900, fontSize: 104, color: t.text, minWidth: 250, fontVariantNumeric: "tabular-nums" }}>{pct}%</div>
      </div>

      <svg width={CW} height={CH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {/* ground + shadow */}
        <line x1={0} y1={ground + 48} x2={1080} y2={ground + 48} stroke={alpha(t.text, 0.15)} strokeWidth={4} />
        <ellipse cx={carX + 310 * S} cy={ground + 50} rx={300 * S} ry={20} fill="rgba(0,0,0,0.3)" />

        {/* charger post */}
        <rect x={post.x} y={post.y} width={post.w} height={post.h} rx={t.radius === 0 ? 0 : 24} fill={t.name === "bold" ? "#0a0a0a" : t.dark ? t.bg2 : "#ffffff"} stroke={t.primary} strokeWidth={5} />
        <rect x={post.x + 22} y={post.y + 30} width={post.w - 44} height={90} rx={12} fill={alpha(t.primary, charging ? 0.35 + 0.2 * Math.sin(frame / 5) : 0.15)} />
        <g transform={`translate(${post.x + post.w / 2 - 26}, ${post.y + 48})`}>
          <path d="M30 0 13 30h12l-3 24 20-32H30l2-22z" fill={t.primary} />
        </g>

        {/* cable */}
        <path d={cablePath} fill="none" stroke="#111" strokeWidth={16} strokeLinecap="round" strokeDasharray={cableLen} strokeDashoffset={cable * cableLen} />
        <path d={cablePath} fill="none" stroke={alpha(t.primary, 0.9)} strokeWidth={5} strokeLinecap="round" strokeDasharray={cableLen} strokeDashoffset={cable * cableLen} />
        {charging &&
          [0, 0.33, 0.66].map((o) => {
            const k = ((frame - chargeStart) / 28 + o) % 1;
            // approximate point on the bezier for the energy dots
            const bx = (u: number) => {
              const p0 = cableFrom, p3 = port;
              const p1 = { x: cableFrom.x - 120, y: cableFrom.y + 40 };
              const p2 = { x: port.x + 110, y: port.y + 160 };
              const m = 1 - u;
              return {
                x: m * m * m * p0.x + 3 * m * m * u * p1.x + 3 * m * u * u * p2.x + u * u * u * p3.x,
                y: m * m * m * p0.y + 3 * m * m * u * p1.y + 3 * m * u * u * p2.y + u * u * u * p3.y,
              };
            };
            const pt = bx(k);
            return <circle key={o} cx={pt.x} cy={pt.y} r={10} fill={t.accent} style={{ filter: `drop-shadow(0 0 10px ${t.accent})` }} />;
          })}

        {/* car */}
        <g transform={`translate(${carX}, ${carY}) scale(${S})`}>
          <path d={CAR_BODY} fill={body} stroke={alpha(t.dark ? "#000" : "#000", 0.25)} strokeWidth={3} />
          <path d={CAR_WIN_1} fill={glass} />
          <path d={CAR_WIN_2} fill={glass} />
          <rect x={560} y={124} width={26} height={12} rx={6} fill={t.accent} opacity={0.9} />
          <rect x={32} y={124} width={22} height={12} rx={6} fill="#ef4444" opacity={0.8} />
          <line x1={150} y1={128} x2={520} y2={128} stroke={alpha("#000000", 0.12)} strokeWidth={3} />
          {/* charge port glow */}
          <circle cx={545} cy={112} r={charging ? 16 + Math.sin(frame / 4) * 3 : 10} fill={charging ? t.accent : alpha("#000", 0.3)} style={charging ? { filter: `drop-shadow(0 0 14px ${t.accent})` } : undefined} />
          <Wheel cx={152} cy={178} rot={wheelRot} t={t} />
          <Wheel cx={468} cy={178} rot={wheelRot} t={t} />
        </g>
      </svg>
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

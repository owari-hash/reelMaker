import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { useTheme } from "./context";
import { alpha, type Theme } from "./themes";


const Blob: React.FC<{ x: number; y: number; size: number; color: string; blur?: number; opacity?: number }> = ({
  x,
  y,
  size,
  color,
  blur = 80,
  opacity = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      background: `radial-gradient(circle, ${color} 0%, transparent 68%)`,
      filter: `blur(${blur}px)`,
      opacity,
    }}
  />
);

const Particles: React.FC<{ frame: number; color: string; count?: number; seed: string }> = ({
  frame,
  color,
  count = 26,
  seed,
}) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = random(`${seed}x${i}`) * 1080;
      const speed = 1.2 + random(`${seed}s${i}`) * 2.6;
      const size = 3 + random(`${seed}z${i}`) * 7;
      const y = 2000 - ((frame * speed + random(`${seed}o${i}`) * 2100) % 2100);
      const o = interpolate(y, [0, 400, 1500, 2000], [0, 0.8, 0.8, 0]);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x + Math.sin((frame + i * 30) / 40) * 20,
            top: y,
            width: size,
            height: size,
            borderRadius: 99,
            background: color,
            boxShadow: `0 0 ${size * 3}px ${color}`,
            opacity: o * 0.7,
          }}
        />
      );
    })}
  </>
);

/** Perspective grid "floor" rushing toward the viewer. */
const SpeedFloor: React.FC<{ frame: number; color: string }> = ({ frame, color }) => (
  <div
    style={{
      position: "absolute",
      left: -540,
      right: -540,
      bottom: -200,
      height: 900,
      transform: "perspective(600px) rotateX(68deg)",
      transformOrigin: "center bottom",
      backgroundImage: `linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px)`,
      backgroundSize: "120px 120px",
      backgroundPosition: `0 ${(frame * 6) % 120}px`,
      maskImage: "linear-gradient(to top, black 10%, transparent 85%)",
      WebkitMaskImage: "linear-gradient(to top, black 10%, transparent 85%)",
      opacity: 0.55,
    }}
  />
);

const Aurora: React.FC<{ t: Theme; frame: number; index: number }> = ({ t, frame, index }) => {
  const s = frame / 30;
  const shift = index * 1.7;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(170deg, ${t.bg} 0%, ${t.bg2} 70%, ${t.bg} 100%)` }}>
      <Blob x={540 + Math.sin(s * 0.5 + shift) * 320} y={420 + Math.cos(s * 0.4 + shift) * 160} size={1100} color={alpha(t.primary, 0.42)} blur={60} />
      <Blob x={300 + Math.cos(s * 0.35 + shift) * 260} y={1300 + Math.sin(s * 0.45) * 200} size={900} color={alpha(t.accent, 0.22)} blur={70} />
      <Blob x={880 + Math.sin(s * 0.3 + 2 + shift) * 200} y={950} size={700} color={alpha(t.primary, 0.2)} blur={70} />
      <SpeedFloor frame={frame} color={alpha(t.primary, 0.35)} />
      <Particles frame={frame} color={t.accent} seed="aur" />
    </AbsoluteFill>
  );
};

const Blocks: React.FC<{ t: Theme; frame: number; index: number }> = ({ t, frame, index }) => {
  // Alternate colourways per scene for a poster feel.
  const palettes = [
    { bg: t.bg, band: t.bg2, dot: alpha(t.accent, 0.18) },
    { bg: "#0a0a0a", band: t.bg, dot: alpha(t.accent, 0.14) },
    { bg: t.bg2, band: t.bg, dot: alpha("#ffffff", 0.1) },
  ];
  const p = palettes[index % palettes.length];
  const drift = (frame * 1.4) % 400;
  return (
    <AbsoluteFill style={{ background: p.bg, overflow: "hidden" }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: -600 + i * 700 + drift,
            top: -400,
            width: 260,
            height: 3000,
            background: p.band,
            transform: "rotate(24deg)",
            opacity: 0.9,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(${p.dot} 3px, transparent 3.5px)`,
          backgroundSize: "36px 36px",
          maskImage: "linear-gradient(135deg, black 0%, transparent 55%)",
          WebkitMaskImage: "linear-gradient(135deg, black 0%, transparent 55%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -220,
          bottom: -220,
          width: 760,
          height: 760,
          borderRadius: "50%",
          border: `60px solid ${alpha(t.accent, 0.14)}`,
          transform: `rotate(${frame}deg)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Paper: React.FC<{ t: Theme; frame: number; index: number }> = ({ t, frame, index }) => {
  const s = frame / 30;
  return (
    <AbsoluteFill style={{ background: t.bg }}>
      <Blob x={900 + Math.sin(s * 0.4 + index) * 120} y={260 + Math.cos(s * 0.3) * 80} size={1000} color={alpha(t.primary, 0.16)} blur={40} />
      <Blob x={120 + Math.cos(s * 0.35 + index) * 100} y={1650} size={900} color={alpha(t.accent, 0.12)} blur={40} />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${alpha(t.text, 0.045)} 1.5px, transparent 1.5px), linear-gradient(90deg, ${alpha(t.text, 0.045)} 1.5px, transparent 1.5px)`,
          backgroundSize: "108px 108px",
          maskImage: "radial-gradient(circle at 50% 45%, black 30%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(circle at 50% 45%, black 30%, transparent 80%)",
        }}
      />
    </AbsoluteFill>
  );
};

const Mesh: React.FC<{ t: Theme; frame: number; index: number }> = ({ t, frame, index }) => {
  const s = frame / 30 + index * 2;
  return (
    <AbsoluteFill style={{ background: t.bg }}>
      <Blob x={200 + Math.sin(s * 0.5) * 200} y={300 + Math.cos(s * 0.4) * 200} size={1200} color={alpha(t.primary, 0.55)} blur={90} />
      <Blob x={950 + Math.cos(s * 0.45) * 160} y={900 + Math.sin(s * 0.3) * 260} size={1000} color={alpha(t.accent, 0.32)} blur={90} />
      <Blob x={400 + Math.sin(s * 0.33) * 260} y={1700} size={1100} color={alpha("#ec4899", 0.3)} blur={100} />
      {Array.from({ length: 60 }, (_, i) => {
        const tw = 0.3 + 0.7 * Math.abs(Math.sin(frame / 18 + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: random(`st${i}`) * 1080,
              top: random(`sty${i}`) * 1920,
              width: 4,
              height: 4,
              borderRadius: 9,
              background: "#fff",
              opacity: tw * 0.5,
            }}
          />
        );
      })}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 540 - (500 + i * 220),
            top: 960 - (500 + i * 220),
            width: (500 + i * 220) * 2,
            height: (500 + i * 220) * 2,
            borderRadius: "50%",
            border: `2px solid ${alpha("#ffffff", 0.06)}`,
            transform: `scale(${1 + Math.sin(frame / 50 + i) * 0.03})`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

const Sunset: React.FC<{ t: Theme; frame: number; index: number }> = ({ t, frame, index }) => {
  const angle = 160 + Math.sin(frame / 60) * 12 + index * 8;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${angle}deg, ${t.bg} 0%, ${t.bg2} 100%)`, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 540 - 520,
          top: 1180 + Math.sin(frame / 45) * 30,
          width: 1040,
          height: 1040,
          borderRadius: "50%",
          background: `linear-gradient(180deg, ${alpha(t.accent, 0.55)}, ${alpha("#ffffff", 0.05)})`,
          maskImage: "repeating-linear-gradient(180deg, black 0 60px, transparent 60px 84px)",
          WebkitMaskImage: "repeating-linear-gradient(180deg, black 0 60px, transparent 60px 84px)",
        }}
      />
      {Array.from({ length: 7 }, (_, i) => {
        const size = 60 + random(`sh${i}`) * 140;
        const y = (random(`shy${i}`) * 2200 - frame * (0.8 + random(`sv${i}`) * 1.6)) % 2200;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: random(`shx${i}`) * 1000,
              top: y < -200 ? y + 2200 : y,
              width: size,
              height: size,
              borderRadius: i % 2 ? "50%" : 28,
              border: `5px solid ${alpha("#ffffff", 0.22)}`,
              transform: `rotate(${frame * (i % 2 ? 1 : -1)}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Scanlines: React.FC<{ t: Theme; frame: number }> = ({ t, frame }) => {
  const flicker = 0.92 + random(`fl${frame}`) * 0.08;
  return (
    <AbsoluteFill style={{ background: t.bg, opacity: flicker }}>
      <Blob x={540} y={900} size={1500} color={alpha(t.primary, 0.16)} blur={60} />
      {Array.from({ length: 14 }, (_, i) => {
        const col = Array.from({ length: 30 }, (_, j) => (random(`b${i}-${j}-${Math.floor(frame / 6)}`) > 0.5 ? "1" : "0")).join("\n");
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 30 + i * 76,
              top: ((frame * (2 + (i % 4))) % 2400) - 1200,
              fontFamily: t.mono,
              fontSize: 30,
              lineHeight: 1.4,
              whiteSpace: "pre",
              color: alpha(t.primary, 0.1),
            }}
          >
            {col}
          </div>
        );
      })}
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, ${alpha("#000000", 0.35)} 0 2px, transparent 2px 5px)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Theme background, keyed to the absolute reel frame so motion is continuous across cuts. */
export const ThemeBackground: React.FC<{ absFrame: number; index: number }> = ({ absFrame, index }) => {
  const t = useTheme();
  let inner: React.ReactNode;
  switch (t.background) {
    case "blocks":
      inner = <Blocks t={t} frame={absFrame} index={index} />;
      break;
    case "paper":
      inner = <Paper t={t} frame={absFrame} index={index} />;
      break;
    case "mesh":
      inner = <Mesh t={t} frame={absFrame} index={index} />;
      break;
    case "sunset":
      inner = <Sunset t={t} frame={absFrame} index={index} />;
      break;
    case "scanlines":
      inner = <Scanlines t={t} frame={absFrame} />;
      break;
    case "aurora":
    default:
      inner = <Aurora t={t} frame={absFrame} index={index} />;
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {inner}
      <AbsoluteFill
        style={{
          background: t.dark
            ? "radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,0.55) 100%)"
            : "radial-gradient(ellipse at 50% 45%, transparent 60%, rgba(0,0,0,0.06) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const isVideo = (src: string) => /\.(mp4|webm|mov|m4v)$/i.test(src);

/** Full-bleed photo/video with a slow push-in, darkened for legibility. */
export const MediaBackdrop: React.FC<{ src: string; dim?: number; blur?: number }> = ({ src, dim = 0.55, blur = 0 }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 300], [1.08, 1.22]);
  const media = isVideo(src) ? (
    <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  ) : (
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, filter: blur ? `blur(${blur}px)` : undefined }}>{media}</AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${alpha(t.dark ? "#000000" : t.bg, dim * 0.7)} 0%, ${alpha(t.dark ? "#000000" : t.bg, dim)} 55%, ${alpha(t.dark ? t.bg : t.bg, Math.min(1, dim + 0.35))} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const NOISE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.6 -0.3'/></filter><rect width='256' height='256' filter='url(#n)'/></svg>`
  );

/** Film grain overlay; offset jumps every frame so it shimmers. */
export const Grain: React.FC<{ amount: number }> = ({ amount }) => {
  const frame = useCurrentFrame();
  if (amount <= 0) return null;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url("${NOISE}")`,
        backgroundPosition: `${Math.floor(random(`gx${frame}`) * 256)}px ${Math.floor(random(`gy${frame}`) * 256)}px`,
        opacity: amount,
        mixBlendMode: "overlay",
        pointerEvents: "none",
      }}
    />
  );
};

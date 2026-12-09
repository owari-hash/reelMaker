import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SyncedCaptions, type CaptionPhrase } from "./engine/Captions";

const EPLUG_VO_PHRASES: CaptionPhrase[] = [
  {
    startSec: 0.05,
    endSec: 2.95,
    words: ["Цахилгаан", "машинтай", "юу?", "Замдаа", "хэзээ", "ч", "бүү", "санаа", "зов."],
  },
  {
    startSec: 3.67,
    endSec: 7.31,
    words: ["180", "киловаттын", "хурдан", "цэнэглэгчээр", "хэдхэн", "минутад", "цэнэглэ."],
  },
  {
    startSec: 7.33,
    endSec: 9.85,
    words: ["Очихоосоо", "өмнө", "аль", "станц", "сул", "байгааг", "шууд", "хар."],
  },
  {
    startSec: 11.0,
    endSec: 13.97,
    words: ["Станцаа", "ол,", "залга,", "QPay-ээр", "хялбар", "төл."],
  },
  {
    startSec: 14.83,
    endSec: 16.8,
    words: ["Өнөөдөр", "манай", "вэбсайтад", "бүртгүүлээрэй."],
  },
];

const THEME = {
  bg: "#05090e",
  surface: "#0b121b",
  surfaceGlass: "rgba(12, 19, 29, 0.78)",
  emerald: "#10b981",
  emeraldBright: "#34d399",
  cyan: "#22d3ee",
  text: "#f8fafc",
  muted: "#94a3b8",
  dim: "#475569",
  hairline: "rgba(255, 255, 255, 0.08)",
  emeraldBorder: "rgba(52, 211, 153, 0.32)",
};

const FONT = "'Segoe UI', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

/* ---------------- CUSTOM CRISP SVG ICONS (NO EMOJIS) ---------------- */
const BoltIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = THEME.emeraldBright,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M13 2L4.5 13.5H11.5L10.5 22L19.5 10.5H12.5L13 2Z"
      fill={color}
    />
  </svg>
);

const PinIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = THEME.emeraldBright,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z"
      fill={color}
    />
  </svg>
);

const PlugIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = THEME.cyan,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M16 7V3M8 7V3M5 7H19V11C19 14.31 16.31 17 13 17H11C7.69 17 5 14.31 5 11V7ZM12 17V22"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const WalletIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = THEME.emeraldBright,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect
      x="3"
      y="5"
      width="18"
      height="14"
      rx="3"
      stroke={color}
      strokeWidth={2.1}
    />
    <path d="M3 10H21" stroke={color} strokeWidth={2.1} />
    <circle cx="16.5" cy="14.5" r="1.4" fill={color} />
  </svg>
);

const ArrowRightIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 32,
  color = "#042f2e",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M5 12H19M19 12L13 6M19 12L13 18"
      stroke={color}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* ---------------- CINEMATIC STUDIO BACKDROP ---------------- */
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  x: (i * 173 + 60) % 1020,
  speed: 0.7 + (i % 5) * 0.35,
  size: 3 + (i % 4) * 2,
  offset: i * 47,
  isCyan: i % 3 === 0,
}));

const StudioBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.015) * 70;
  const driftY = Math.cos(frame * 0.012) * 50;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg, overflow: "hidden" }}>
      {/* Architectural hairline grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
        }}
      />

      {/* Moving key light */}
      <div
        style={{
          position: "absolute",
          top: -280 + driftY,
          left: 540 + driftX,
          width: 1100,
          height: 1100,
          transform: "translateX(-50%)",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(16,185,129,0.22) 0%, rgba(34,211,238,0.07) 42%, transparent 70%)",
          filter: "blur(36px)",
        }}
      />

      {/* Lower rim light */}
      <div
        style={{
          position: "absolute",
          bottom: -360 - driftY * 0.6,
          left: 540 - driftX * 0.7,
          width: 960,
          height: 960,
          transform: "translateX(-50%)",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(34,211,238,0.16) 0%, rgba(16,185,129,0.04) 48%, transparent 72%)",
          filter: "blur(42px)",
        }}
      />

      {/* Floating subtle energy particles */}
      {PARTICLES.map((p, idx) => {
        const y = 1980 - ((frame * p.speed * 2.2 + p.offset * 15) % 2080);
        const alpha = interpolate(y, [0, 300, 1600, 1960], [0, 0.55, 0.55, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: p.x,
              top: y,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              backgroundColor: p.isCyan ? THEME.cyan : THEME.emeraldBright,
              opacity: alpha * 0.65,
              boxShadow: `0 0 ${p.size * 3}px ${
                p.isCyan ? THEME.cyan : THEME.emeraldBright
              }`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------- MINIMAL EDITORIAL HEADER ---------------- */
const TopBar: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 68,
        left: 60,
        right: 60,
        paddingBottom: 20,
        borderBottom: `1px solid ${THEME.hairline}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 30,
        opacity,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Img
          src={staticFile("eplug-mark.png")}
          style={{ width: 38, height: 38, borderRadius: 9, display: "block" }}
        />
        <span
          style={{
            fontSize: 26,
            fontWeight: 800,
            color: THEME.text,
            letterSpacing: -0.6,
          }}
        >
          Eplug
        </span>
      </div>

      <span
        style={{
          fontSize: 21,
          fontWeight: 600,
          color: "rgba(248, 250, 252, 0.58)",
          letterSpacing: 0.8,
        }}
      >
        eplug.mn
      </span>
    </div>
  );
};

/* ---------------- BOTTOM STORY SEGMENTS ---------------- */
const SegmentIndicator: React.FC = () => {
  const frame = useCurrentFrame();
  const segments = [
    { start: 0, end: 110 },
    { start: 110, end: 220 },
    { start: 220, end: 330 },
    { start: 330, end: 445 },
    { start: 445, end: 540 },
  ];

  return (
    <div
      style={{
        position: "absolute",
        bottom: 58,
        left: 60,
        right: 60,
        display: "flex",
        gap: 12,
        zIndex: 30,
      }}
    >
      {segments.map((seg, i) => {
        const pct = interpolate(frame, [seg.start, seg.end], [0, 100], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              flex: 1,
              height: 6,
              borderRadius: 999,
              background: "rgba(255,255,255,0.12)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                borderRadius: 999,
                background: `linear-gradient(90deg, ${THEME.emerald}, ${THEME.cyan})`,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- MASKED KINETIC TEXT HELPER ---------------- */
const RevealLine: React.FC<{
  delay: number;
  children: React.ReactNode;
}> = ({ delay, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: frame - delay,
    fps,
    config: { damping: 16, stiffness: 140 },
  });
  return (
    <div style={{ overflow: "hidden" }}>
      <div
        style={{
          transform: `translateY(${interpolate(p, [0, 1], [110, 0])}%)`,
          opacity: interpolate(p, [0, 0.35, 1], [0, 1, 1]),
        }}
      >
        {children}
      </div>
    </div>
  );
};

/* ================ SCENE 1: EDITORIAL KINETIC HOOK ================ */
const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camScale = interpolate(frame, [0, 110], [1.03, 1.0]);
  const fadeOut = interpolate(frame, [95, 110], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lineDraw = interpolate(frame, [6, 55], [1200, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ruleWidth = interpolate(
    spring({ frame: frame - 18, fps, config: { damping: 16 } }),
    [0, 1],
    [0, 100]
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: "0 64px",
        opacity: fadeOut,
        transform: `scale(${camScale})`,
      }}
    >
      {/* Subtle sweeping architectural energy curve in background */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: 0.38,
        }}
      >
        <path
          d="M -40 1320 C 260 1160, 520 1380, 1120 960"
          fill="none"
          stroke={THEME.emeraldBright}
          strokeWidth={3}
          strokeDasharray={1200}
          strokeDashoffset={lineDraw}
        />
        <path
          d="M -40 1370 C 280 1220, 540 1430, 1120 1020"
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={1.5}
          strokeDasharray={1200}
          strokeDashoffset={lineDraw}
        />
      </svg>

      {/* Asymmetric Left-Aligned Swiss Editorial Layout */}
      <div style={{ width: "100%", zIndex: 5 }}>
        <RevealLine delay={4}>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: THEME.muted,
              letterSpacing: 4,
              marginBottom: 34,
            }}
          >
            ЦАХИЛГААН МАШИНТАЙ ЮУ?
          </div>
        </RevealLine>

        <RevealLine delay={10}>
          <div
            style={{
              fontSize: 128,
              fontWeight: 900,
              color: THEME.text,
              lineHeight: 0.96,
              letterSpacing: -4.5,
            }}
          >
            ЗАМДАА
          </div>
        </RevealLine>

        <RevealLine delay={17}>
          <div
            style={{
              fontSize: 128,
              fontWeight: 900,
              color: THEME.text,
              lineHeight: 0.96,
              letterSpacing: -4.5,
            }}
          >
            ХЭЗЭЭ Ч
          </div>
        </RevealLine>

        <RevealLine delay={24}>
          <div
            style={{
              fontSize: 132,
              fontWeight: 900,
              color: THEME.emeraldBright,
              lineHeight: 1.0,
              letterSpacing: -4.5,
            }}
          >
            БҮҮ ЗОГС.
          </div>
        </RevealLine>

        {/* Crisp expanding hairline rule */}
        <div
          style={{
            width: `${ruleWidth}%`,
            height: 2,
            background: THEME.hairline,
            marginTop: 52,
            marginBottom: 36,
          }}
        />

        <RevealLine delay={32}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
            }}
          >
            <span
              style={{
                fontSize: 30,
                fontWeight: 600,
                color: THEME.text,
                letterSpacing: -0.3,
              }}
            >
              120 кВт DC хурдан сүлжээ
            </span>
            <span
              style={{
                fontSize: 22,
                fontWeight: 600,
                color: THEME.muted,
                letterSpacing: 1,
              }}
            >
              УБ · ОРОН НУТАГ
            </span>
          </div>
        </RevealLine>
      </div>
    </AbsoluteFill>
  );
};

/* ================ SCENE 2: 120 KW PRECISION DASHBOARD ================ */
const SceneSpeed: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 15 } });
  const fadeOut = interpolate(frame, [95, 110], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const kw = Math.round(
    interpolate(frame, [6, 62], [0, 120], { extrapolateRight: "clamp" })
  );
  const pct = Math.round(
    interpolate(frame, [6, 78], [18, 80], { extrapolateRight: "clamp" })
  );

  const TOTAL_TICKS = 36;
  const activeTicks = Math.round((kw / 120) * TOTAL_TICKS);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 64px",
        opacity: enter * fadeOut,
        transform: `translateY(${interpolate(enter, [0, 1], [40, 0])}px)`,
      }}
    >
      <div
        style={{
          fontSize: 24,
          fontWeight: 700,
          color: THEME.emeraldBright,
          letterSpacing: 3,
          marginBottom: 34,
        }}
      >
        DC ХУРДАН ЦЭНЭГЛЭГЧ
      </div>

      {/* Precision Segmented EV Cluster */}
      <div
        style={{
          width: 620,
          height: 620,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(16,185,129,0.10) 0%, rgba(11,18,27,0.92) 68%)",
          border: `1px solid ${THEME.hairline}`,
          boxShadow:
            "0 40px 120px rgba(0,0,0,0.65), inset 0 0 60px rgba(16,185,129,0.08)",
          position: "relative",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          marginBottom: 44,
        }}
      >
        <svg width={620} height={620} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: TOTAL_TICKS }).map((_, idx) => {
            const angleDeg = -215 + (idx / (TOTAL_TICKS - 1)) * 250;
            const rad = (angleDeg * Math.PI) / 180;
            const rOuter = 278;
            const rInner = idx % 3 === 0 ? 240 : 254;
            const x1 = 310 + Math.cos(rad) * rInner;
            const y1 = 310 + Math.sin(rad) * rInner;
            const x2 = 310 + Math.cos(rad) * rOuter;
            const y2 = 310 + Math.sin(rad) * rOuter;
            const isActive = idx <= activeTicks;
            return (
              <line
                key={idx}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={
                  isActive
                    ? idx > 26
                      ? THEME.cyan
                      : THEME.emeraldBright
                    : "rgba(255,255,255,0.12)"
                }
                strokeWidth={idx % 3 === 0 ? 7 : 4}
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        <div style={{ textAlign: "center", zIndex: 5 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 8,
            }}
          >
            <BoltIcon size={34} color={THEME.emeraldBright} />
            <span
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: THEME.muted,
                letterSpacing: 1.5,
              }}
            >
              MAX POWER
            </span>
          </div>
          <div
            style={{
              fontSize: 162,
              fontWeight: 900,
              color: THEME.text,
              lineHeight: 0.92,
              letterSpacing: -5,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {kw}
          </div>
          <div
            style={{
              fontSize: 40,
              fontWeight: 800,
              color: THEME.emeraldBright,
              marginTop: 6,
            }}
          >
            кВт DC
          </div>
        </div>
      </div>

      {/* Battery cell bar + live telemetry */}
      <div
        style={{
          width: "100%",
          background: THEME.surfaceGlass,
          border: `1px solid ${THEME.hairline}`,
          borderRadius: 28,
          padding: "26px 32px",
          backdropFilter: "blur(16px)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <span style={{ fontSize: 26, fontWeight: 700, color: THEME.text }}>
            Батерей цэнэглэлт
          </span>
          <span
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: THEME.cyan,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {pct}%
          </span>
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          {Array.from({ length: 10 }).map((_, i) => {
            const filled = (i + 1) * 10 <= pct;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 22,
                  borderRadius: 6,
                  background: filled
                    ? `linear-gradient(180deg, ${THEME.emeraldBright}, ${THEME.emerald})`
                    : "rgba(255,255,255,0.08)",
                  boxShadow: filled
                    ? "0 0 14px rgba(16,185,129,0.45)"
                    : "none",
                }}
              />
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            fontWeight: 600,
            color: THEME.muted,
          }}
        >
          <span>BYD · Tesla · Бүх EV</span>
          <span style={{ color: THEME.emeraldBright }}>Бодит цагийн хяналт</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================ SCENE 3: IPHONE APP MOCKUP + LIVE MAP ================ */
const STATIONS = [
  { name: "Зайсан Хилл", info: "2/2 сул", kw: "120 кВт", x: 190, y: 290 },
  { name: "МЕТА ЦЕНТР", info: "2/2 сул", kw: "120 кВт", x: 430, y: 210 },
  { name: "Тэрэлж · Чойр", info: "Сул байгаа", kw: "60–120 кВт", x: 640, y: 340 },
];

const SceneMapPhone: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneSpring = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 110 },
  });
  const fadeOut = interpolate(frame, [95, 110], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const routeDraw = interpolate(frame, [10, 58], [700, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 58px",
        opacity: fadeOut,
      }}
    >
      {/* Headline above phone */}
      <div style={{ textAlign: "center", marginBottom: 34 }}>
        <div
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: THEME.emeraldBright,
            letterSpacing: 2.5,
            marginBottom: 10,
          }}
        >
          БОДИТ ЦАГИЙН ГАЗРЫН ЗУРАГ
        </div>
        <div
          style={{
            fontSize: 60,
            fontWeight: 900,
            color: THEME.text,
            letterSpacing: -1.5,
            lineHeight: 1.08,
          }}
        >
          Очихоос өмнө сул эсэхийг хар
        </div>
      </div>

      {/* Sleek Titanium iPhone Frame */}
      <div
        style={{
          width: 840,
          height: 1120,
          borderRadius: 68,
          padding: 14,
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.28), rgba(148,163,184,0.12), rgba(255,255,255,0.05))",
          boxShadow: "0 50px 140px rgba(0,0,0,0.8)",
          transform: `translateY(${interpolate(phoneSpring, [0, 1], [120, 0])}px) scale(${interpolate(phoneSpring, [0, 1], [0.94, 1])})`,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 56,
            background: "#070d15",
            overflow: "hidden",
            position: "relative",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {/* Dynamic Island */}
          <div
            style={{
              position: "absolute",
              top: 18,
              left: "50%",
              transform: "translateX(-50%)",
              width: 170,
              height: 38,
              borderRadius: 999,
              background: "#000",
              zIndex: 20,
            }}
          />

          {/* Interactive Dark Vector Map */}
          <svg
            width={812}
            height={540}
            viewBox="0 0 812 540"
            style={{ display: "block", background: "#08111c" }}
          >
            {/* Map grid & roads */}
            <g stroke="rgba(148,163,184,0.12)" strokeWidth={2}>
              <line x1="0" y1="120" x2="812" y2="120" />
              <line x1="0" y1="260" x2="812" y2="260" />
              <line x1="0" y1="400" x2="812" y2="400" />
              <line x1="160" y1="0" x2="160" y2="540" />
              <line x1="390" y1="0" x2="390" y2="540" />
              <line x1="620" y1="0" x2="620" y2="540" />
              <path d="M 40 460 Q 260 320 430 210 T 760 110" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={10} />
            </g>

            {/* Animated glowing EV route */}
            <path
              d="M 190 290 Q 300 220 430 210 T 640 340"
              fill="none"
              stroke={THEME.emeraldBright}
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray={700}
              strokeDashoffset={routeDraw}
            />

            {/* Station Pins */}
            {STATIONS.map((s, idx) => {
              const pop = spring({
                frame: frame - (12 + idx * 10),
                fps,
                config: { damping: 12 },
              });
              return (
                <g
                  key={s.name}
                  transform={`translate(${s.x}, ${s.y}) scale(${pop})`}
                >
                  <circle
                    r={26}
                    fill="rgba(16,185,129,0.22)"
                    stroke={THEME.emeraldBright}
                    strokeWidth={2}
                  />
                  <circle r={11} fill={THEME.emeraldBright} />
                </g>
              );
            })}
          </svg>

          {/* Bottom Sheet Station List inside Phone */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              top: 460,
              background:
                "linear-gradient(180deg, rgba(11,18,27,0.96), rgba(7,12,19,1))",
              borderTopLeftRadius: 36,
              borderTopRightRadius: 36,
              borderTop: `1px solid ${THEME.hairline}`,
              padding: "24px 32px",
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            <div
              style={{
                width: 64,
                height: 6,
                borderRadius: 999,
                background: "rgba(255,255,255,0.18)",
                alignSelf: "center",
                marginBottom: 4,
              }}
            />
            {STATIONS.map((s, idx) => {
              const cardSpring = spring({
                frame: frame - (16 + idx * 10),
                fps,
                config: { damping: 14 },
              });
              return (
                <div
                  key={s.name}
                  style={{
                    opacity: cardSpring,
                    transform: `translateY(${interpolate(cardSpring, [0, 1], [35, 0])}px)`,
                    background: "rgba(255,255,255,0.035)",
                    border: `1px solid ${THEME.hairline}`,
                    borderRadius: 24,
                    padding: "24px 28px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 16,
                        background: "rgba(16,185,129,0.14)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <PinIcon size={28} color={THEME.emeraldBright} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: 30,
                          fontWeight: 800,
                          color: THEME.text,
                        }}
                      >
                        {s.name}
                      </div>
                      <div
                        style={{
                          fontSize: 22,
                          color: THEME.muted,
                          fontWeight: 600,
                          marginTop: 4,
                        }}
                      >
                        {s.kw} DC
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "10px 20px",
                      borderRadius: 999,
                      background: "rgba(16,185,129,0.16)",
                      border: `1px solid ${THEME.emeraldBorder}`,
                      color: THEME.emeraldBright,
                      fontSize: 22,
                      fontWeight: 700,
                    }}
                  >
                    {s.info}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================ SCENE 4: ENERGY TIMELINE FLOW ================ */
const STEPS = [
  {
    num: "01",
    title: "Станцаа олох",
    desc: "Ойролцоох сул цэнэглэгчийг газрын зургаас шууд сонгоно.",
    icon: <PinIcon size={34} color="#042f2e" />,
  },
  {
    num: "02",
    title: "Залгаад эхлүүл",
    desc: "RFID карт уншуулж эсвэл апп-аар ганц товшилтоор цэнэглэнэ.",
    icon: <PlugIcon size={34} color="#042f2e" />,
  },
  {
    num: "03",
    title: "QPay-ээр төлөх",
    desc: "кВт·ц тутамд ил тод тариф — ямар ч нууц шимтгэлгүй.",
    icon: <WalletIcon size={34} color="#042f2e" />,
  },
];

const SceneSteps: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeOut = interpolate(frame, [100, 115], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const beamHeight = interpolate(frame, [6, 60], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: "0 64px",
        opacity: fadeOut,
      }}
    >
      <div style={{ marginBottom: 56 }}>
        <div
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: THEME.cyan,
            letterSpacing: 3,
            marginBottom: 14,
          }}
        >
          ЕРДӨӨ 3 АЛХАМ
        </div>
        <div
          style={{
            fontSize: 68,
            fontWeight: 900,
            color: THEME.text,
            lineHeight: 1.08,
            letterSpacing: -1.8,
          }}
        >
          Хамгийн хялбар
          <br />
          цэнэглэлт
        </div>
      </div>

      {/* Vertical energy rail + step nodes */}
      <div style={{ position: "relative", paddingLeft: 18 }}>
        {/* Background rail */}
        <div
          style={{
            position: "absolute",
            left: 59,
            top: 48,
            bottom: 48,
            width: 4,
            background: "rgba(255,255,255,0.1)",
            borderRadius: 999,
          }}
        />
        {/* Active glowing energy beam */}
        <div
          style={{
            position: "absolute",
            left: 59,
            top: 48,
            height: `${beamHeight * 0.78}%`,
            width: 4,
            background: `linear-gradient(180deg, ${THEME.emeraldBright}, ${THEME.cyan})`,
            boxShadow: `0 0 18px ${THEME.emeraldBright}`,
            borderRadius: 999,
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 46 }}>
          {STEPS.map((st, idx) => {
            const s = spring({
              frame: frame - idx * 14,
              fps,
              config: { damping: 14, stiffness: 130 },
            });
            return (
              <div
                key={st.num}
                style={{
                  opacity: s,
                  transform: `translateX(${interpolate(s, [0, 1], [60, 0])}px)`,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 32,
                }}
              >
                <div
                  style={{
                    minWidth: 84,
                    height: 84,
                    borderRadius: 24,
                    background: `linear-gradient(135deg, ${THEME.emeraldBright}, ${THEME.cyan})`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 16px 40px rgba(16,185,129,0.35)",
                    zIndex: 5,
                  }}
                >
                  {st.icon}
                </div>

                <div
                  style={{
                    flex: 1,
                    background: THEME.surfaceGlass,
                    border: `1px solid ${THEME.hairline}`,
                    borderRadius: 28,
                    padding: "28px 32px",
                  }}
                >
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: THEME.emeraldBright,
                      letterSpacing: 2,
                      marginBottom: 6,
                    }}
                  >
                    АЛХАМ {st.num}
                  </div>
                  <div
                    style={{
                      fontSize: 36,
                      fontWeight: 800,
                      color: THEME.text,
                      marginBottom: 10,
                    }}
                  >
                    {st.title}
                  </div>
                  <div
                    style={{
                      fontSize: 25,
                      color: THEME.muted,
                      lineHeight: 1.4,
                      fontWeight: 500,
                    }}
                  >
                    {st.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================ SCENE 5: MINIMALIST BRAND END-CARD ================ */
const SceneCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lockupSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });
  const arrowX = 6 * Math.sin(frame * 0.2);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: "0 64px",
        opacity: lockupSpring,
      }}
    >
      {/* Horizontal Brand Lockup (Clean, no glowing squircle box) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 28,
          marginBottom: 56,
          transform: `translateY(${interpolate(lockupSpring, [0, 1], [35, 0])}px)`,
        }}
      >
        <Img
          src={staticFile("eplug-mark.png")}
          style={{ width: 96, height: 96, borderRadius: 22, display: "block" }}
        />
        <div>
          <div
            style={{
              fontSize: 64,
              fontWeight: 900,
              color: THEME.text,
              letterSpacing: -2,
              lineHeight: 1,
            }}
          >
            Eplug
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: THEME.emeraldBright,
              letterSpacing: 2.5,
              marginTop: 8,
            }}
          >
            120 КВТ EV СҮЛЖЭЭ
          </div>
        </div>
      </div>

      {/* Big Architectural Statement */}
      <RevealLine delay={8}>
        <div
          style={{
            fontSize: 88,
            fontWeight: 900,
            color: THEME.text,
            lineHeight: 1.02,
            letterSpacing: -3,
            marginBottom: 24,
          }}
        >
          Өнөөдөр
          <br />
          цэнэглэ.
        </div>
      </RevealLine>

      <RevealLine delay={16}>
        <div
          style={{
            fontSize: 30,
            color: THEME.muted,
            fontWeight: 500,
            marginBottom: 58,
          }}
        >
          Үнэгүй бүртгүүлээд RFID картаа холбоорой
        </div>
      </RevealLine>

      {/* High-contrast Editorial Action Bar (no cheesy gradient pill) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "30px 38px",
          borderRadius: 20,
          backgroundColor: THEME.text,
          marginBottom: 64,
        }}
      >
        <span
          style={{
            color: "#05090e",
            fontSize: 44,
            fontWeight: 900,
            letterSpacing: -1,
          }}
        >
          eplug.mn
        </span>
        <div style={{ transform: `translateX(${arrowX}px)` }}>
          <ArrowRightIcon size={38} color="#05090e" />
        </div>
      </div>

      {/* Clean Architectural Contact Grid */}
      <div
        style={{
          borderTop: `1px solid ${THEME.hairline}`,
          paddingTop: 28,
          display: "flex",
          justifyContent: "space-between",
          fontSize: 24,
          fontWeight: 600,
          color: THEME.muted,
        }}
      >
        <div>
          <div style={{ fontSize: 16, letterSpacing: 1.5, marginBottom: 6 }}>
            УТАС
          </div>
          <div style={{ color: THEME.text }}>7707-2707</div>
        </div>
        <div>
          <div style={{ fontSize: 16, letterSpacing: 1.5, marginBottom: 6 }}>
            И-МЭЙЛ
          </div>
          <div style={{ color: THEME.text }}>info@eplug.mn</div>
        </div>
        <div>
          <div style={{ fontSize: 16, letterSpacing: 1.5, marginBottom: 6 }}>
            СОШИАЛ
          </div>
          <div style={{ color: THEME.emeraldBright }}>@eplug.mn</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================ MAIN COMPOSITION ================ */
export const EplugReel: React.FC = () => {
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Audio src={staticFile("eplug-sfx.wav")} volume={0.22} />
      <Sequence from={0} durationInFrames={110}>
        <Audio src={staticFile("vo-1.mp3")} volume={1} />
      </Sequence>
      <Sequence from={110} durationInFrames={110}>
        <Audio src={staticFile("vo-2.mp3")} volume={1} />
      </Sequence>
      <Sequence from={220} durationInFrames={110}>
        <Audio src={staticFile("vo-3.mp3")} volume={1} />
      </Sequence>
      <Sequence from={330} durationInFrames={115}>
        <Audio src={staticFile("vo-4.mp3")} volume={1} />
      </Sequence>
      <Sequence from={445} durationInFrames={95}>
        <Audio src={staticFile("vo-5.mp3")} volume={1} />
      </Sequence>

      <StudioBackdrop />
      <TopBar />

      <Sequence from={0} durationInFrames={110}>
        <SceneHook />
      </Sequence>

      <Sequence from={110} durationInFrames={110}>
        <SceneSpeed />
      </Sequence>

      <Sequence from={220} durationInFrames={110}>
        <SceneMapPhone />
      </Sequence>

      <Sequence from={330} durationInFrames={115}>
        <SceneSteps />
      </Sequence>

      <Sequence from={445} durationInFrames={95}>
        <SceneCTA />
      </Sequence>

      <SyncedCaptions phrases={EPLUG_VO_PHRASES} bottom={116} />
      <SegmentIndicator />
    </AbsoluteFill>
  );
};

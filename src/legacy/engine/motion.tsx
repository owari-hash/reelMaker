import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EPLUG_THEME, SAFE_AREA } from "./theme";

/**
 * Commercial camera rig for subtle cinematic push-ins, pans, and settle curves.
 */
export const CameraRig: React.FC<{
  children: React.ReactNode;
  fromScale?: number;
  toScale?: number;
  fromX?: number;
  toX?: number;
  fromY?: number;
  toY?: number;
  durationFrames?: number;
}> = ({
  children,
  fromScale = 1.03,
  toScale = 1.0,
  fromX = 0,
  toX = 0,
  fromY = 12,
  toY = 0,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const span = Math.max(1, durationFrames ?? durationInFrames);

  const scale = interpolate(frame, [0, span], [fromScale, toScale], {
    extrapolateRight: "clamp",
  });
  const x = interpolate(frame, [0, span], [fromX, toX], {
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [0, span], [fromY, toY], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Smooth commercial scene wrapper with configurable enter/exit cross-dissolve & subtle zoom cut.
 */
export const SceneTransition: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
}> = ({
  children,
  durationInFrames,
  fadeInFrames = 12,
  fadeOutFrames = 12,
}) => {
  const frame = useCurrentFrame();

  const enterOpacity =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], { extrapolateRight: "clamp" })
      : 1;
  const exitOpacity =
    fadeOutFrames > 0
      ? interpolate(
          frame,
          [durationInFrames - fadeOutFrames, durationInFrames],
          [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 1;

  const enterY = interpolate(frame, [0, fadeInFrames], [24, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(enterOpacity, exitOpacity),
        transform: `translateY(${enterY}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Masked kinetic text reveal for crisp editorial headlines.
 */
export const KineticLine: React.FC<{
  children: React.ReactNode;
  delay?: number;
}> = ({ children, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  return (
    <div style={{ overflow: "hidden" }}>
      <div
        style={{
          opacity: interpolate(p, [0, 0.6, 1], [0, 1, 1]),
          transform: `translateY(${interpolate(p, [0, 1], [48, 0])}px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/**
 * Layered Eplug forest-green studio backdrop with subtle architectural grid,
 * drifting key/rim lights, and radial vignette.
 */
export const StudioEnvironment: React.FC = () => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.015) * 65;
  const driftY = Math.cos(frame * 0.012) * 45;

  return (
    <AbsoluteFill style={{ backgroundColor: EPLUG_THEME.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(155deg, #060d0a 0%, #0d2a1c 48%, #15653f 100%)",
          opacity: 0.78,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(216,236,225,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(216,236,225,0.035) 1px, transparent 1px)",
          backgroundSize: "88px 88px",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -260 + driftY,
          left: 540 + driftX,
          width: 980,
          height: 980,
          transform: "translateX(-50%)",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(52,211,153,0.22) 0%, rgba(27,124,78,0.08) 45%, transparent 72%)",
          filter: "blur(40px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -320 - driftY * 0.6,
          left: 540 - driftX * 0.6,
          width: 900,
          height: 900,
          transform: "translateX(-50%)",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(16,185,129,0.16) 0%, transparent 68%)",
          filter: "blur(48px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 48%, transparent 55%, rgba(4,8,6,0.65) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Sleek smartphone device frame for real Eplug app/website product demos.
 */
export const DeviceFrame: React.FC<{
  children: React.ReactNode;
  width?: number;
  height?: number;
}> = ({ children, width = 560, height = 1040 }) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 56,
        padding: 14,
        background:
          "linear-gradient(145deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 100%)",
        boxShadow:
          "0 40px 90px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(216,236,225,0.16)",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 44,
          overflow: "hidden",
          position: "relative",
          backgroundColor: "#0b1410",
        }}
      >
        {children}
        {/* Subtle top notch pill */}
        <div
          style={{
            position: "absolute",
            top: 14,
            left: "50%",
            transform: "translateX(-50%)",
            width: 130,
            height: 28,
            borderRadius: 999,
            backgroundColor: "#040806",
          }}
        />
      </div>
    </div>
  );
};

export const SafeContainer: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <AbsoluteFill
    style={{
      paddingTop: SAFE_AREA.top,
      paddingBottom: SAFE_AREA.bottom,
      paddingLeft: SAFE_AREA.horizontal,
      paddingRight: SAFE_AREA.horizontal,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

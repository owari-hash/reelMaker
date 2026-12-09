import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EPLUG_THEME, FONT_STACK, SAFE_AREA } from "./theme";

export interface CaptionPhrase {
  startSec: number;
  endSec: number;
  words: string[];
}

export const SyncedCaptions: React.FC<{
  phrases: CaptionPhrase[];
  bottom?: number;
}> = ({ phrases, bottom = SAFE_AREA.bottom - 50 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const active = phrases.find((p) => sec >= p.startSec && sec <= p.endSec);
  if (!active) return null;

  const enter = spring({
    frame: Math.max(0, frame - Math.round(active.startSec * fps)),
    fps,
    config: { damping: 18, stiffness: 160 },
  });

  const progress = interpolate(
    sec,
    [active.startSec, active.endSec],
    [0, active.words.length],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const activeIdx = Math.min(active.words.length - 1, Math.floor(progress));

  return (
    <div
      style={{
        position: "absolute",
        bottom,
        left: SAFE_AREA.horizontal,
        right: SAFE_AREA.horizontal,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [14, 0])}px)`,
      }}
    >
      <div
        style={{
          padding: "16px 26px",
          borderRadius: 18,
          backgroundColor: "rgba(4, 11, 8, 0.88)",
          border: `1px solid ${EPLUG_THEME.emeraldBorder}`,
          backdropFilter: "blur(10px)",
          fontFamily: FONT_STACK,
          fontSize: 32,
          fontWeight: 700,
          lineHeight: 1.32,
          textAlign: "center",
          boxShadow: "0 12px 36px rgba(0, 0, 0, 0.55)",
        }}
      >
        {active.words.map((word, i) => {
          const isCurrent = i === activeIdx;
          const isSpoken = i < activeIdx;
          return (
            <span
              key={i}
              style={{
                color: isCurrent
                  ? EPLUG_THEME.emeraldBright
                  : isSpoken
                  ? EPLUG_THEME.text
                  : "rgba(216, 236, 225, 0.48)",
                transition: "color 80ms linear",
              }}
            >
              {word}
              {i < active.words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};

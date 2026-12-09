import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useReel, useTheme } from "./context";
import { stripMarkup } from "./text";
import { alpha } from "./themes";
import type { CaptionCue } from "./types";

interface TimedWord {
  text: string;
  start: number;
  end: number;
}

interface Chunk {
  words: TimedWord[];
  start: number;
  end: number;
}

/** Split a cue into short 1–3 word chunks with per-word timing weighted by length. */
const chunkCue = (cue: CaptionCue): Chunk[] => {
  let timed: TimedWord[];
  if (cue.words && cue.words.length > 0) {
    // Hold each word until the next one starts so the highlight never blinks off.
    timed = cue.words.map((w, i) => ({ text: w.text, start: w.start, end: Math.max(w.end, cue.words![i + 1]?.start ?? w.end) }));
  } else {
    const words = stripMarkup(cue.text).split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    const weights = words.map((w) => w.length + 2);
    const total = weights.reduce((a, b) => a + b, 0);
    const span = Math.max(0.2, cue.end - cue.start);
    let t = cue.start;
    timed = words.map((w, i) => {
      const d = (weights[i] / total) * span;
      const tw = { text: w, start: t, end: t + d };
      t += d;
      return tw;
    });
  }
  const chunks: Chunk[] = [];
  let cur: TimedWord[] = [];
  let chars = 0;
  for (const w of timed) {
    const endsSentence = /[.!?,:;]$/.test(w.text);
    if (cur.length > 0 && (cur.length >= 3 || chars + w.text.length > 15)) {
      chunks.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
      chars = 0;
    }
    cur.push(w);
    chars += w.text.length + 1;
    if (endsSentence) {
      chunks.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
      chars = 0;
    }
  }
  if (cur.length) chunks.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
  return chunks;
};

export const Captions: React.FC<{ cues: CaptionCue[]; style: "pop" | "bar" }> = ({ cues, style }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const chunks = React.useMemo(() => cues.flatMap(chunkCue), [cues]);
  const active = chunks.find((c, i) => {
    const next = chunks[i + 1];
    const holdUntil = next ? Math.min(next.start, c.end + 0.35) : c.end + 0.35;
    return sec >= c.start && sec < holdUntil;
  });
  if (!active) return null;

  const enter = spring({ frame: frame - Math.round(active.start * fps), fps, config: { damping: 12, stiffness: 220, mass: 0.6 } });

  if (style === "bar") {
    return (
      <div style={{ position: "absolute", left: 60, right: 60, top: 1500, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            padding: "20px 32px",
            borderRadius: 22,
            background: t.dark ? "rgba(0,0,0,0.72)" : "rgba(255,255,255,0.92)",
            fontFamily: t.body,
            fontWeight: 800,
            fontSize: 46,
            color: t.text,
            opacity: enter,
          }}
        >
          {active.words.map((w, i) => (
            <span key={i} style={{ color: sec >= w.start && sec < w.end ? t.primary : undefined }}>
              {i ? " " : ""}
              {w.text}
            </span>
          ))}
        </div>
      </div>
    );
  }

  const wordState = (w: TimedWord) => ({ on: sec >= w.start && sec < w.end, said: sec >= w.end });
  const enterStyle: React.CSSProperties = {
    opacity: interpolate(enter, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
  };

  // Every variant keeps word widths identical between states (colour/transform only),
  // so the highlight moving never re-wraps the line.
  switch (t.layout) {
    case "poster":
      return (
        <div style={{ position: "absolute", left: 80, right: 60, top: 1455, display: "flex", flexWrap: "wrap", columnGap: 20, ...enterStyle, transform: `translateX(${interpolate(enter, [0, 1], [-60, 0])}px)` }}>
          {active.words.map((w, i) => {
            const { on, said } = wordState(w);
            return (
              <span key={i} style={{ position: "relative", fontFamily: t.display, fontWeight: 700, fontSize: 78, lineHeight: 1.05, textTransform: "uppercase", color: on ? t.accent : said ? "#ffffff" : alpha("#ffffff", 0.55) }}>
                {w.text}
                <span style={{ position: "absolute", left: 0, right: 0, bottom: -4, height: 10, background: t.accent, transform: `scaleX(${on ? 1 : 0})`, transformOrigin: "left" }} />
              </span>
            );
          })}
        </div>
      );
    case "editorial":
      return (
        <div style={{ position: "absolute", left: 72, right: 72, top: 1480, ...enterStyle, transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)` }}>
          <div style={{ fontFamily: t.body, fontWeight: 700, fontSize: 58, lineHeight: 1.28, color: t.text }}>
            {active.words.map((w, i) => {
              const { on, said } = wordState(w);
              return (
                <span key={i} style={{ color: on ? t.primary : said ? t.text : alpha(t.text, 0.4), backgroundImage: on ? `linear-gradient(${alpha(t.accent, 0.22)}, ${alpha(t.accent, 0.22)})` : undefined, backgroundSize: "100% 40%", backgroundPosition: "0 85%", backgroundRepeat: "no-repeat" }}>
                  {i ? " " : ""}
                  {w.text}
                </span>
              );
            })}
          </div>
        </div>
      );
    case "glass":
      return (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1460, display: "flex", justifyContent: "center", ...enterStyle, transform: `scale(${interpolate(enter, [0, 1], [0.9, 1])})` }}>
          <div
            style={{
              padding: "18px 34px",
              borderRadius: 999,
              background: alpha("#ffffff", 0.1),
              border: `1.5px solid ${alpha("#ffffff", 0.25)}`,
              backdropFilter: "blur(20px)",
              fontFamily: t.display,
              fontWeight: 700,
              fontSize: 54,
              color: "#ffffff",
              textAlign: "center",
            }}
          >
            {active.words.map((w, i) => {
              const { on, said } = wordState(w);
              return (
                <span key={i} style={{ color: on ? t.accent : said ? "#ffffff" : alpha("#ffffff", 0.5), textShadow: on ? `0 0 24px ${alpha(t.accent, 0.8)}` : undefined }}>
                  {i ? " " : ""}
                  {w.text}
                </span>
              );
            })}
          </div>
        </div>
      );
    case "sticker":
      return (
        <div style={{ position: "absolute", left: 50, right: 50, top: 1460, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, ...enterStyle, transform: `rotate(-2deg) scale(${interpolate(enter, [0, 1], [0.6, 1])})` }}>
          {active.words.map((w, i) => {
            const { on } = wordState(w);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 900,
                  fontSize: 70,
                  color: on ? t.accent : "#ffffff",
                  WebkitTextStroke: "10px #3b0a2a",
                  paintOrder: "stroke fill",
                  textShadow: "5px 6px 0 #3b0a2a",
                  transform: `translateY(${on ? -8 : 0}px) rotate(${on ? (i % 2 ? 3 : -3) : 0}deg)`,
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      );
    case "window":
      return (
        <div style={{ position: "absolute", left: 50, right: 50, top: 1460, ...enterStyle }}>
          <div style={{ padding: "18px 28px", borderRadius: 14, background: alpha("#000000", 0.75), border: `2px solid ${alpha(t.primary, 0.4)}`, fontFamily: t.mono, fontWeight: 700, fontSize: 44, lineHeight: 1.35, color: t.text }}>
            <span style={{ color: t.primary }}>&gt; </span>
            {active.words.map((w, i) => {
              const { on, said } = wordState(w);
              return (
                <span key={i} style={{ color: on ? t.onPrimary : said ? t.text : alpha(t.text, 0.4), background: on ? t.primary : undefined }}>
                  {i ? " " : ""}
                  {w.text}
                </span>
              );
            })}
          </div>
        </div>
      );
  }

  const light = !t.dark;
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        top: 1470,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 18,
        rowGap: 6,
        transform: `scale(${interpolate(enter, [0, 1], [0.7, 1])}) translateY(${interpolate(enter, [0, 1], [30, 0])}px)`,
        opacity: interpolate(enter, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
      }}
    >
      {active.words.map((w, i) => {
        const on = sec >= w.start && sec < w.end;
        const said = sec >= w.end;
        const wf = frame - Math.round(w.start * fps);
        const bump = on ? spring({ frame: wf, fps, config: { damping: 10, stiffness: 300 } }) : 1;
        // Box grows without overshoot so it never spills past the word.
        const boxIn = on ? spring({ frame: wf, fps, config: { damping: 200, stiffness: 400 } }) : 1;
        const boxColor = t.name === "bold" || t.name === "sunset" ? t.accent : t.primary;
        return (
          <span
            key={i}
            style={{
              position: "relative",
              display: "inline-block",
              fontFamily: t.name === "terminal" ? t.mono : "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: 66,
              lineHeight: 1.12,
              letterSpacing: "-0.01em",
              textTransform: "uppercase",
              padding: "0 14px",
              color: on ? (light ? "#ffffff" : t.onPrimary) : light ? t.text : "#ffffff",
              opacity: on || said ? 1 : 0.85,
              transform: `scale(${on ? 1 + 0.08 * bump : 1}) rotate(${on ? -2 : 0}deg)`,
              textShadow: on || light ? undefined : "0 6px 24px rgba(0,0,0,0.65)",
              WebkitTextStroke: on || light ? undefined : "12px rgba(0,0,0,0.85)",
              paintOrder: "stroke fill",
            }}
          >
            {on && (
              <span
                style={{
                  position: "absolute",
                  inset: "4px 0 2px",
                  borderRadius: t.radius === 0 ? 0 : 18,
                  background: boxColor,
                  boxShadow: t.glow ? `0 0 40px ${alpha(boxColor, 0.6)}` : "0 10px 30px rgba(0,0,0,0.3)",
                  zIndex: -1,
                  transform: `scaleX(${interpolate(boxIn, [0, 1], [0.9, 1])})`,
                }}
              />
            )}
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

export const BrandBar: React.FC = () => {
  const t = useTheme();
  const { spec } = useReel();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 4, fps, config: { damping: 18, stiffness: 120 } });
  if (!spec.brand?.name && !spec.brand?.logo) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 112,
        left: 72,
        right: 72,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: p,
        transform: `translateY(${(1 - p) * -30}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        {spec.brand?.logo && (
          <Img src={staticFile(spec.brand.logo)} style={{ width: 68, height: 68, borderRadius: t.radius === 0 ? 0 : 18 }} />
        )}
        {spec.brand?.name && (
          <div style={{ fontFamily: t.body, fontWeight: 900, fontSize: 40, color: t.text, letterSpacing: "-0.02em" }}>{spec.brand.name}</div>
        )}
      </div>
      {spec.brand?.url && (
        <div
          style={{
            padding: "10px 20px",
            borderRadius: t.radius === 0 ? 0 : 999,
            border: `2px solid ${alpha(t.text, 0.2)}`,
            fontFamily: t.name === "terminal" ? t.mono : t.body,
            fontWeight: 700,
            fontSize: 28,
            color: t.muted,
          }}
        >
          {spec.brand.url}
        </div>
      )}
    </div>
  );
};

/** Stories-style segment indicator, one segment per scene. */
export const Progress: React.FC<{ starts: number[]; frames: number[] }> = ({ starts, frames }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 60, left: 72, right: 72, display: "flex", gap: 10 }}>
      {starts.map((s, i) => {
        const pct = interpolate(frame, [s, s + frames[i]], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ flex: 1, height: 8, borderRadius: 8, background: alpha(t.text, 0.18), overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: t.dark ? t.primary : t.primary, borderRadius: 8 }} />
          </div>
        );
      })}
    </div>
  );
};

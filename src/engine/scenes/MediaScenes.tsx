import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useTheme } from "../context";
import { MediaBackdrop } from "../backgrounds";
import { Glyph } from "../glyphs";
import { Kicker, KineticText, TypeCursor, fitText } from "../text";
import { alpha, type Theme } from "../themes";
import type { CodeScene, MediaScene, PhoneScene } from "../types";
import { BOX, Card, SceneFrame, usePop } from "./layout";

export const Phone: React.FC<{ scene: PhoneScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const titleSize = fitText(scene.title, t, { maxWidth: BOX.width, maxHeight: 280, max: 110 });

  const enter = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 90 } });
  const phoneH = 860;
  const phoneW = 430;
  const tiltY = interpolate(enter, [0, 1], [-28, -8]) + Math.sin(frame / 40) * 3;
  const tiltX = interpolate(enter, [0, 1], [22, 6]);
  // Gentle zoom (not a pan) so callout pins stay over the right spot.
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.07]);
  const callouts = scene.callouts ?? [];

  return (
    <SceneFrame justify="flex-start" gap={44}>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {scene.kicker && <Kicker text={scene.kicker} />}
        <KineticText text={scene.title} size={titleSize} delay={2} stagger={3} />
      </div>
      <div style={{ position: "relative", height: phoneH, perspective: 2400 }}>
        {/* Glow pad under the device */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 760,
            height: 760,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${alpha(t.primary, t.dark ? 0.45 : 0.25)} 0%, transparent 65%)`,
            filter: "blur(30px)",
            opacity: enter,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            width: phoneW,
            height: phoneH,
            marginLeft: -phoneW / 2,
            transform: `translateY(${(1 - enter) * 500}px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 64,
              padding: 14,
              background: "linear-gradient(145deg, #3a3f44 0%, #111417 40%, #2a2e33 100%)",
              boxShadow: `0 60px 120px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(255,255,255,0.14)`,
            }}
          >
            <div style={{ width: "100%", height: "100%", borderRadius: 52, overflow: "hidden", position: "relative", background: "#000" }}>
              <Img
                src={staticFile(scene.image)}
                style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(115deg, rgba(255,255,255,0.22) 0%, transparent 30%)",
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 16,
                  left: "50%",
                  width: 120,
                  height: 34,
                  marginLeft: -60,
                  borderRadius: 999,
                  background: "#000",
                }}
              />
            </div>
          </div>
        </div>
        {callouts.map((c, i) => {
          const p = spring({ frame: frame - 26 - i * 14, fps, config: { damping: 12, stiffness: 160 } });
          // Pin position on the (zooming) screen, in SceneFrame coordinates.
          const sx = 14 + (c.x - 0.5) * (phoneW - 28) * zoom + (phoneW - 28) / 2;
          const sy = 14 + (c.y - 0.5) * (phoneH - 28) * zoom + (phoneH - 28) / 2;
          const px = 540 - BOX.x - phoneW / 2 + sx;
          const py = sy;
          const estWidth = c.text.length * 21 + (c.icon ? 110 : 60);
          const roomLeft = BOX.x + px - 30;
          const roomRight = 1080 - (BOX.x + px + 30);
          const leftSide = c.x < 0.5 ? roomLeft >= estWidth || roomLeft > roomRight : roomRight < estWidth && roomLeft > roomRight;
          return (
            <div key={i} style={{ position: "absolute", left: px, top: py, opacity: p }}>
              {/* pin */}
              <div
                style={{
                  position: "absolute",
                  left: -16,
                  top: -16,
                  width: 32,
                  height: 32,
                  borderRadius: 99,
                  background: t.accent,
                  border: `5px solid ${t.dark ? "#fff" : t.text}`,
                  transform: `scale(${p})`,
                  boxShadow: `0 0 0 ${10 + ((frame + i * 10) % 30)}px ${alpha(t.accent, 0.25 * (1 - ((frame + i * 10) % 30) / 30))}`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: -44,
                  [leftSide ? "right" : "left"]: 30,
                  whiteSpace: "nowrap",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "18px 26px",
                  borderRadius: t.radius === 0 ? 0 : 26,
                  background: t.name === "bold" ? t.accent : t.dark ? "#ffffff" : t.text,
                  color: t.name === "bold" ? t.onPrimary : t.dark ? "#0b1410" : "#ffffff",
                  fontFamily: t.body,
                  fontWeight: 800,
                  fontSize: 36,
                  boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
                  transform: `scale(${p}) translateX(${(1 - p) * (leftSide ? 40 : -40)}px)`,
                  transformOrigin: leftSide ? "right center" : "left center",
                }}
              >
                {c.icon && <Glyph name={c.icon} size={38} color={t.name === "bold" ? t.onPrimary : t.primary} />}
                {c.text}
              </div>
            </div>
          );
        })}
      </div>
    </SceneFrame>
  );
};

export const Media: React.FC<{ scene: MediaScene }> = ({ scene }) => {
  const t = useTheme();
  const titleSize = scene.title ? fitText(scene.title, t, { maxWidth: BOX.width, maxHeight: 560, max: 170 }) : 0;
  return (
    <>
      <MediaBackdrop src={scene.src} dim={scene.title ? 0.6 : 0.2} />
      {scene.title && (
        <SceneFrame justify="flex-start" gap={30} style={{ justifyContent: "flex-end" }}>
          {scene.kicker && <Kicker text={scene.kicker} />}
          <KineticText text={scene.title} size={titleSize} delay={6} stagger={3} color="#ffffff" />
        </SceneFrame>
      )}
    </>
  );
};

/* ------------------------------ code window ------------------------------ */

type Tok = { text: string; kind: "plain" | "string" | "number" | "comment" | "keyword" | "key" | "punct" };

const KEYWORDS = /^(const|let|await|async|return|fetch|function|new|true|false|null|import|from|export|if|else|curl|POST|GET|PUT|DELETE)$/;

const tokenize = (line: string): Tok[] => {
  const out: Tok[] = [];
  const re = /(\/\/.*$|#.*$)|("(?:[^"\\]|\\.)*"(\s*:)?|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|([^\sA-Za-z_$\d"']+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m[1]) out.push({ text: m[1], kind: "comment" });
    else if (m[2]) out.push({ text: m[2], kind: m[3] ? "key" : "string" });
    else if (m[4]) out.push({ text: m[4], kind: "number" });
    else if (m[5]) out.push({ text: m[5], kind: KEYWORDS.test(m[5]) ? "keyword" : "plain" });
    else out.push({ text: m[0], kind: m[6] ? "plain" : "punct" });
  }
  return out;
};

const tokColor = (t: Theme, kind: Tok["kind"]) => {
  const light = !t.dark;
  switch (kind) {
    case "string":
      return light ? "#15803d" : "#a7f3a0";
    case "number":
      return light ? "#b45309" : "#fbbf24";
    case "comment":
      return light ? "#94a3b8" : alpha(t.text, 0.4);
    case "keyword":
      return light ? "#7c3aed" : "#c4b5fd";
    case "key":
      return light ? "#0369a1" : "#7dd3fc";
    case "punct":
      return light ? "#475569" : alpha(t.text, 0.65);
    default:
      return t.text;
  }
};

export const Code: React.FC<{ scene: CodeScene }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const titleSize = fitText(scene.title, t, { maxWidth: BOX.width, maxHeight: 300, max: 110 });
  const lines = scene.code.replace(/\r/g, "").split("\n");
  const totalChars = lines.reduce((a, l) => a + l.length + 1, 0);
  const typeEnd = Math.min(durationInFrames * 0.6, 14 + totalChars * 0.45);
  const shown = Math.floor(interpolate(frame, [12, typeEnd], [0, totalChars], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const win = usePop(4, { damping: 16, stiffness: 120 });
  const longest = Math.max(...lines.map((l) => l.length), 10);
  // Short snippets get big type; long ones shrink to fit the width.
  const codeSize = Math.min(lines.length <= 6 ? 50 : 36, (BOX.width - 80) / (longest * 0.6));

  let budget = shown;
  return (
    <SceneFrame gap={40}>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {scene.kicker && <Kicker text={scene.kicker} />}
        <KineticText text={scene.title} size={titleSize} delay={2} stagger={3} />
      </div>
      <div style={{ opacity: win, transform: `translateY(${(1 - win) * 80}px) scale(${0.92 + 0.08 * win})` }}>
        <Card highlight style={{ padding: 0, overflow: "hidden", background: t.dark ? "rgba(3, 10, 7, 0.88)" : "#0f172a", color: "#fff" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "22px 30px",
              borderBottom: `2px solid ${alpha("#ffffff", 0.08)}`,
            }}
          >
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
              <div key={c} style={{ width: 20, height: 20, borderRadius: 99, background: c }} />
            ))}
            {scene.label && (
              <div style={{ marginLeft: 18, fontFamily: t.mono, fontWeight: 700, fontSize: 28, color: t.dark ? t.primary : "#86efac" }}>{scene.label}</div>
            )}
          </div>
          <div style={{ padding: "28px 34px 34px", fontFamily: t.mono, fontSize: codeSize, lineHeight: 1.5, whiteSpace: "pre", minHeight: lines.length * codeSize * 1.5 + 62 }}>
            {lines.map((line, li) => {
              const visibleLen = Math.max(0, Math.min(line.length, budget));
              const wasBudget = budget;
              budget -= line.length + 1;
              const isCursor = wasBudget >= 0 && wasBudget <= line.length;
              let used = 0;
              return (
                <div key={li} style={{ minHeight: codeSize * 1.5 }}>
                  {tokenize(line).map((tok, ti) => {
                    if (used >= visibleLen) return null;
                    const part = tok.text.slice(0, visibleLen - used);
                    used += tok.text.length;
                    return (
                      <span key={ti} style={{ color: t.dark ? tokColor(t, tok.kind) : tokColor({ ...t, dark: true }, tok.kind) }}>
                        {part}
                      </span>
                    );
                  })}
                  {isCursor && <TypeCursor frame={frame} color={t.primary} />}
                </div>
              );
            })}
          </div>
        </Card>
      </div>
      {scene.badges && scene.badges.length > 0 && (
        <div style={{ display: "flex", gap: 18 }}>
          {scene.badges.map((b, i) => (
            <Badge key={i} label={b.label} value={b.value} delay={Math.round(typeEnd) - 6 + i * 6} />
          ))}
        </div>
      )}
    </SceneFrame>
  );
};

const Badge: React.FC<{ label: string; value: string; delay: number }> = ({ label, value, delay }) => {
  const t = useTheme();
  const p = usePop(delay);
  return (
    <Card style={{ flex: 1, padding: "24px 26px", opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ fontFamily: t.body, fontWeight: 800, fontSize: 24, letterSpacing: "0.12em", textTransform: "uppercase", color: t.muted }}>{label}</div>
      <div style={{ fontFamily: t.display, fontWeight: 900, fontSize: 46, color: t.primary, marginTop: 6, whiteSpace: "nowrap" }}>{value}</div>
    </Card>
  );
};

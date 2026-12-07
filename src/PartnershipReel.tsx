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
import {
  ArrowRightSvg,
  BoltSvg,
  BuildingSvg,
  CodeNodesSvg,
  NetworkSvg,
  PinSvg,
} from "./engine/Icons";
import {
  CameraRig,
  DeviceFrame,
  KineticLine,
  SafeContainer,
  SceneTransition,
  StudioEnvironment,
} from "./engine/motion";
import { EPLUG_THEME, FONT_STACK, SAFE_AREA } from "./engine/theme";

const TopBrandBar: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.14);

  return (
    <div
      style={{
        position: "absolute",
        top: 64,
        left: SAFE_AREA.horizontal,
        right: SAFE_AREA.horizontal,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 20,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Img
          src={staticFile("eplug-mark.png")}
          style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            border: `1px solid ${EPLUG_THEME.hairline}`,
          }}
        />
        <span
          style={{
            fontSize: 30,
            fontWeight: 800,
            color: EPLUG_THEME.text,
            letterSpacing: -0.5,
          }}
        >
          eplug.mn
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 20px",
          borderRadius: 999,
          backgroundColor: EPLUG_THEME.cardGlass,
          border: `1px solid ${EPLUG_THEME.emeraldBorder}`,
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: EPLUG_THEME.emeraldBright,
            opacity: pulse,
          }}
        />
        <span
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: EPLUG_THEME.mint,
            letterSpacing: 1.4,
          }}
        >
          ХАМТЫН АЖИЛЛАГАА
        </span>
      </div>
    </div>
  );
};

const ProgressFooter: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const pct = Math.min(100, (frame / Math.max(1, durationInFrames - 1)) * 100);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 92,
        left: SAFE_AREA.horizontal,
        right: SAFE_AREA.horizontal,
        zIndex: 20,
      }}
    >
      <div
        style={{
          height: 4,
          borderRadius: 999,
          backgroundColor: "rgba(216,236,225,0.14)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            borderRadius: 999,
            backgroundColor: EPLUG_THEME.emeraldBright,
          }}
        />
      </div>
    </div>
  );
};

/* ---------------- SCENE 1: PARTNERSHIP INVITATION (0 - 6.8s) ---------------- */
const ScenePartnershipHook: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hubSpring = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 14, stiffness: 110 },
  });

  const nodes = [
    {
      label: "Программ хангамж",
      sub: "Платформ & Интеграц",
      Icon: CodeNodesSvg,
      delay: 26,
    },
    {
      label: "Үйлчилгээний байгууллага",
      sub: "Бизнес & Хамтын ажиллагаа",
      Icon: BuildingSvg,
      delay: 38,
    },
    {
      label: "Цэнэглэх сүлжээ",
      sub: "Нэгдсэн дэд бүтэц",
      Icon: NetworkSvg,
      delay: 50,
    },
  ];

  return (
    <SceneTransition durationInFrames={duration} fadeInFrames={10} fadeOutFrames={14}>
      <CameraRig fromScale={1.04} toScale={1.0} fromY={18} toY={0} durationFrames={duration}>
        <SafeContainer style={{ justifyContent: "space-between" }}>
          <div>
            <KineticLine delay={4}>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: EPLUG_THEME.emeraldBright,
                  letterSpacing: 3,
                  marginBottom: 18,
                }}
              >
                И-ПЛАГ ПЛАТФОРМ
              </div>
            </KineticLine>

            <KineticLine delay={10}>
              <div
                style={{
                  fontSize: 82,
                  fontWeight: 900,
                  color: EPLUG_THEME.text,
                  lineHeight: 1.06,
                  letterSpacing: -2.5,
                }}
              >
                Хамтран
                <br />
                ажиллахыг
                <br />
                <span style={{ color: EPLUG_THEME.emeraldBright }}>урьж байна.</span>
              </div>
            </KineticLine>
          </div>

          {/* Ecosystem Hub + Partner Nodes */}
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {nodes.map((n) => {
              const p = spring({
                frame: Math.max(0, frame - n.delay),
                fps,
                config: { damping: 15, stiffness: 120 },
              });
              const Icon = n.Icon;
              return (
                <div
                  key={n.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    padding: "24px 28px",
                    borderRadius: 24,
                    backgroundColor: EPLUG_THEME.cardGlass,
                    border: `1px solid ${EPLUG_THEME.emeraldBorder}`,
                    opacity: p,
                    transform: `translateX(${interpolate(p, [0, 1], [60, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 18,
                      backgroundColor: "rgba(52, 211, 153, 0.14)",
                      border: `1px solid ${EPLUG_THEME.emeraldBorder}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={32} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 30,
                        fontWeight: 800,
                        color: EPLUG_THEME.text,
                        lineHeight: 1.15,
                      }}
                    >
                      {n.label}
                    </div>
                    <div
                      style={{
                        fontSize: 21,
                        fontWeight: 500,
                        color: EPLUG_THEME.muted,
                        marginTop: 4,
                      }}
                    >
                      {n.sub}
                    </div>
                  </div>
                  <BoltSvg size={26} color={EPLUG_THEME.emeraldBright} />
                </div>
              );
            })}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                marginTop: 8,
                opacity: hubSpring,
              }}
            >
              <div
                style={{
                  height: 1,
                  flex: 1,
                  backgroundColor: EPLUG_THEME.hairline,
                }}
              />
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: EPLUG_THEME.mint,
                  letterSpacing: 1.5,
                }}
              >
                EPLUG НЭГДСЭН СҮЛЖЭЭ
              </span>
              <div
                style={{
                  height: 1,
                  flex: 1,
                  backgroundColor: EPLUG_THEME.hairline,
                }}
              />
            </div>
          </div>
        </SafeContainer>
      </CameraRig>
    </SceneTransition>
  );
};

/* ---------------- SCENE 2: REAL APP DEMO (6.4s - 13.5s) ---------------- */
const SceneAppDiscovery: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 105 },
  });
  const screenZoom = interpolate(frame, [0, duration], [1.0, 1.09], {
    extrapolateRight: "clamp",
  });
  const screenPanY = interpolate(frame, [0, duration], [0, -36], {
    extrapolateRight: "clamp",
  });
  const radar = 0.6 + 0.4 * Math.sin(frame * 0.18);

  return (
    <SceneTransition durationInFrames={duration} fadeInFrames={12} fadeOutFrames={14}>
      <CameraRig fromScale={1.02} toScale={1.0} fromX={-12} toX={0} durationFrames={duration}>
        <SafeContainer style={{ justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ width: "100%" }}>
            <KineticLine delay={4}>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: EPLUG_THEME.emeraldBright,
                  letterSpacing: 2.5,
                  marginBottom: 12,
                }}
              >
                И-ПЛАГ АППЛИКЭЙШН
              </div>
            </KineticLine>
            <KineticLine delay={10}>
              <div
                style={{
                  fontSize: 64,
                  fontWeight: 900,
                  color: EPLUG_THEME.text,
                  lineHeight: 1.08,
                  letterSpacing: -2,
                }}
              >
                Ойр байрлах станцыг
                <br />
                <span style={{ color: EPLUG_THEME.emeraldBright }}>хялбархан ол.</span>
              </div>
            </KineticLine>
          </div>

          {/* Real Eplug App Screenshot inside sleek DeviceFrame */}
          <div
            style={{
              transform: `translateY(${interpolate(phoneSpring, [0, 1], [90, 0])}px) scale(${interpolate(phoneSpring, [0, 1], [0.94, 1])})`,
              opacity: phoneSpring,
              position: "relative",
            }}
          >
            <DeviceFrame width={520} height={960}>
              <Img
                src={staticFile("eplug-app.jpg")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${screenZoom}) translateY(${screenPanY}px)`,
                }}
              />
            </DeviceFrame>

            {/* Floating callout badge */}
            <div
              style={{
                position: "absolute",
                bottom: 56,
                left: -48,
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "18px 24px",
                borderRadius: 20,
                backgroundColor: "rgba(6, 13, 10, 0.92)",
                border: `1.5px solid ${EPLUG_THEME.emeraldBright}`,
                boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  backgroundColor: "rgba(52,211,153,0.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${radar})`,
                }}
              >
                <PinSvg size={24} />
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: EPLUG_THEME.text }}>
                  eplug.mn
                </div>
                <div style={{ fontSize: 16, fontWeight: 600, color: EPLUG_THEME.mint }}>
                  Хамгийн ойр цэнэглэх цэг
                </div>
              </div>
            </div>
          </div>
        </SafeContainer>
      </CameraRig>
    </SceneTransition>
  );
};

/* ---------------- SCENE 3: CHARGE ANYWHERE BENEFIT (13.1s - 19.8s) ---------------- */
const SceneDriverFreedom: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dialProgress = interpolate(frame, [10, 120], [0.15, 0.88], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dashOffset = 553 * (1 - dialProgress);

  const pillars = [
    "Нэгдсэн дижитал платформ",
    "Ойрхон цэнэглэгч олох",
    "Хүссэн газраа цэнэглэх",
  ];

  return (
    <SceneTransition durationInFrames={duration} fadeInFrames={12} fadeOutFrames={14}>
      <CameraRig fromScale={1.03} toScale={1.0} fromY={-12} toY={0} durationFrames={duration}>
        <SafeContainer style={{ justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ width: "100%" }}>
            <KineticLine delay={4}>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: EPLUG_THEME.emeraldBright,
                  letterSpacing: 2.5,
                  marginBottom: 14,
                }}
              >
                ЖОЛООЧ БҮРТ ЗОРИУЛСАН
              </div>
            </KineticLine>
            <KineticLine delay={10}>
              <div
                style={{
                  fontSize: 74,
                  fontWeight: 900,
                  color: EPLUG_THEME.text,
                  lineHeight: 1.06,
                  letterSpacing: -2.2,
                }}
              >
                Хүссэн газраа
                <br />
                <span style={{ color: EPLUG_THEME.emeraldBright }}>цэнэглэ.</span>
              </div>
            </KineticLine>
          </div>

          {/* Glowing Charging Dial */}
          <div
            style={{
              position: "relative",
              width: 380,
              height: 380,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width={380} height={380} viewBox="0 0 220 220">
              <circle
                cx="110"
                cy="110"
                r="88"
                stroke="rgba(216,236,225,0.12)"
                strokeWidth="12"
                fill="rgba(13,31,23,0.75)"
              />
              <circle
                cx="110"
                cy="110"
                r="88"
                stroke={EPLUG_THEME.emeraldBright}
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
                strokeDasharray="553"
                strokeDashoffset={dashOffset}
                transform="rotate(-90 110 110)"
              />
            </svg>
            <div
              style={{
                position: "absolute",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
              }}
            >
              <BoltSvg size={54} color={EPLUG_THEME.emeraldBright} />
              <div
                style={{
                  fontSize: 64,
                  fontWeight: 900,
                  color: EPLUG_THEME.text,
                  lineHeight: 1,
                }}
              >
                {Math.round(dialProgress * 100)}%
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: EPLUG_THEME.mint,
                  letterSpacing: 1.5,
                }}
              >
                ЦЭНЭГЛЭЖ БАЙНА
              </div>
            </div>
          </div>

          {/* 3 Clean Benefit Pills */}
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
            {pillars.map((text, idx) => {
              const p = spring({
                frame: Math.max(0, frame - (20 + idx * 14)),
                fps,
                config: { damping: 16, stiffness: 125 },
              });
              return (
                <div
                  key={text}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "22px 28px",
                    borderRadius: 20,
                    backgroundColor: EPLUG_THEME.cardGlass,
                    border: `1px solid ${EPLUG_THEME.emeraldBorder}`,
                    opacity: p,
                    transform: `translateY(${interpolate(p, [0, 1], [32, 0])}px)`,
                  }}
                >
                  <span style={{ fontSize: 28, fontWeight: 700, color: EPLUG_THEME.text }}>
                    {text}
                  </span>
                  <PinSvg size={26} color={EPLUG_THEME.emeraldBright} />
                </div>
              );
            })}
          </div>
        </SafeContainer>
      </CameraRig>
    </SceneTransition>
  );
};

/* ---------------- SCENE 4: BRAND FINALE & CTA (19.4s - 25.0s) ---------------- */
const SceneBrandFinale: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lockup = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 115 },
  });
  const arrowX = 7 * Math.sin(frame * 0.22);

  return (
    <SceneTransition durationInFrames={duration} fadeInFrames={12} fadeOutFrames={0}>
      <CameraRig fromScale={1.03} toScale={1.0} durationFrames={duration}>
        <SafeContainer style={{ justifyContent: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 26,
              marginBottom: 48,
              opacity: lockup,
              transform: `translateY(${interpolate(lockup, [0, 1], [32, 0])}px)`,
            }}
          >
            <Img
              src={staticFile("eplug-mark.png")}
              style={{
                width: 96,
                height: 96,
                borderRadius: 22,
                border: `1px solid ${EPLUG_THEME.emeraldBorder}`,
              }}
            />
            <div>
              <div
                style={{
                  fontSize: 64,
                  fontWeight: 900,
                  color: EPLUG_THEME.text,
                  letterSpacing: -2,
                  lineHeight: 1,
                }}
              >
                Eplug
              </div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: EPLUG_THEME.emeraldBright,
                  letterSpacing: 2.2,
                  marginTop: 8,
                }}
              >
                EV ЦЭНЭГЛЭХ ПЛАТФОРМ
              </div>
            </div>
          </div>

          <KineticLine delay={8}>
            <div
              style={{
                fontSize: 78,
                fontWeight: 900,
                color: EPLUG_THEME.text,
                lineHeight: 1.06,
                letterSpacing: -2.5,
                marginBottom: 24,
              }}
            >
              Цэнэглэх ирээдүйг
              <br />
              <span style={{ color: EPLUG_THEME.emeraldBright }}>хамтдаа бүтээе.</span>
            </div>
          </KineticLine>

          <KineticLine delay={16}>
            <div
              style={{
                fontSize: 28,
                fontWeight: 500,
                color: EPLUG_THEME.mint,
                marginBottom: 48,
              }}
            >
              Хамтран ажиллах саналаа илгээгээрэй
            </div>
          </KineticLine>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "30px 38px",
              borderRadius: 22,
              backgroundColor: EPLUG_THEME.text,
              marginBottom: 56,
            }}
          >
            <span
              style={{
                color: EPLUG_THEME.bgDeep,
                fontSize: 44,
                fontWeight: 900,
                letterSpacing: -1,
              }}
            >
              eplug.mn
            </span>
            <div style={{ transform: `translateX(${arrowX}px)` }}>
              <ArrowRightSvg size={38} color={EPLUG_THEME.bgDeep} />
            </div>
          </div>

          <div
            style={{
              borderTop: `1px solid ${EPLUG_THEME.hairline}`,
              paddingTop: 26,
              display: "flex",
              justifyContent: "space-between",
              fontSize: 24,
              fontWeight: 600,
              color: EPLUG_THEME.muted,
            }}
          >
            <div>
              <div style={{ fontSize: 16, letterSpacing: 1.5, marginBottom: 4 }}>УТАС</div>
              <div style={{ color: EPLUG_THEME.text }}>7707-2707</div>
            </div>
            <div>
              <div style={{ fontSize: 16, letterSpacing: 1.5, marginBottom: 4 }}>И-МЭЙЛ</div>
              <div style={{ color: EPLUG_THEME.text }}>info@eplug.mn</div>
            </div>
          </div>
        </SafeContainer>
      </CameraRig>
    </SceneTransition>
  );
};

/* ================ MAIN PARTNERSHIP REEL (25s = 750 frames @ 30fps) ================ */
export const PartnershipReel: React.FC = () => {
  return (
    <AbsoluteFill style={{ fontFamily: FONT_STACK }}>
      {/* Mongolian Voiceover (24.19s) + Ducked Ambient Beat/SFX */}
      <Audio src={staticFile("vo-partnership.mp3")} volume={1} />
      <Audio src={staticFile("eplug-sfx.wav")} volume={0.16} />

      <StudioEnvironment />
      <TopBrandBar />

      {/* 0.0s - 6.8s: Partnership Invitation */}
      <Sequence from={0} durationInFrames={204}>
        <ScenePartnershipHook duration={204} />
      </Sequence>

      {/* 6.4s - 13.5s: Real App Discovery Demo (12f overlap cross-dissolve) */}
      <Sequence from={192} durationInFrames={213}>
        <SceneAppDiscovery duration={213} />
      </Sequence>

      {/* 13.1s - 19.8s: Driver Freedom & Charging Ring (12f overlap) */}
      <Sequence from={393} durationInFrames={201}>
        <SceneDriverFreedom duration={201} />
      </Sequence>

      {/* 19.4s - 25.0s: Brand Finale & Partnership CTA (12f overlap) */}
      <Sequence from={582} durationInFrames={168}>
        <SceneBrandFinale duration={168} />
      </Sequence>

      <ProgressFooter />
    </AbsoluteFill>
  );
};

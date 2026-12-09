import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT_STACK } from "./engine/theme";

const VOICE_WINDOWS = [
  { start: 0.05, end: 6.67 },
  { start: 7.56, end: 16.59 },
  { start: 16.9, end: 20.09 },
  { start: 20.8, end: 24.0 },
];

const SCENE_BOUNDS = [
  { start: 0, end: 7.1 },
  { start: 7.1, end: 16.75 },
  { start: 16.75, end: 20.45 },
  { start: 20.45, end: 25.0 },
];

const MONO_FONT = "'JetBrains Mono', 'Cascadia Code', 'Consolas', monospace";

const GridBackdrop: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#040b08",
      backgroundImage: `
        radial-gradient(circle at 50% 26%, rgba(27, 124, 78, 0.24) 0%, rgba(4, 11, 8, 0) 62%),
        linear-gradient(rgba(52, 211, 153, 0.045) 1px, transparent 1px),
        linear-gradient(90deg, rgba(52, 211, 153, 0.045) 1px, transparent 1px)
      `,
      backgroundSize: "100% 100%, 72px 72px, 72px 72px",
    }}
  />
);

const TopHeader: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 72,
      left: 56,
      right: 56,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          backgroundColor: "#15653f",
          border: "1px solid rgba(52, 211, 153, 0.4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="#f8fafc" />
        </svg>
      </div>
      <span
        style={{
          fontSize: 28,
          fontWeight: 800,
          color: "#f8fafc",
          letterSpacing: "-0.02em",
        }}
      >
        eplug.mn
      </span>
      <span style={{ color: "rgba(216,236,225,0.22)", fontSize: 22 }}>|</span>
      <span
        style={{
          fontSize: 18,
          fontWeight: 600,
          letterSpacing: "0.14em",
          color: "#9fb5a9",
        }}
      >
        PARTNER API
      </span>
    </div>

    <div
      style={{
        padding: "8px 18px",
        borderRadius: 999,
        backgroundColor: "rgba(13, 31, 23, 0.85)",
        border: "1px solid rgba(52, 211, 153, 0.35)",
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <div
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          backgroundColor: "#34d399",
        }}
      />
      <span
        style={{
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: "0.08em",
          color: "#34d399",
        }}
      >
        API &amp; SDK БЭЛЭН
      </span>
    </div>
  </div>
);

const PillBadge: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      padding: "10px 20px",
      borderRadius: 999,
      backgroundColor: "rgba(13, 31, 23, 0.85)",
      border: "1px solid rgba(52, 211, 153, 0.32)",
      marginBottom: 28,
    }}
  >
    <span style={{ color: "#34d399", fontSize: 18 }}>⚡</span>
    <span
      style={{
        fontSize: 17,
        fontWeight: 700,
        letterSpacing: "0.12em",
        color: "#34d399",
      }}
    >
      {text}
    </span>
  </div>
);

const SegmentedProgress: React.FC<{ sec: number; isSpeaking: boolean }> = ({
  sec,
  isSpeaking,
}) => (
  <div
    style={{
      position: "absolute",
      bottom: 64,
      left: 56,
      right: 56,
    }}
  >
    {/* Persistent Partner Footer Metadata + Subtle Audio Bars */}
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        paddingBottom: 18,
        marginBottom: 14,
        borderBottom: "1px solid rgba(52, 211, 153, 0.16)",
      }}
    >
      <span
        style={{
          fontFamily: MONO_FONT,
          fontSize: 16,
          letterSpacing: "0.1em",
          color: "#9fb5a9",
        }}
      >
        API.EPLUG.MN · V1.0 · УЛААНБААТАР
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: 4, height: 22 }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const h = isSpeaking
            ? 6 + Math.abs(Math.sin(sec * 12 + i * 0.9)) * 15
            : 4;
          return (
            <div
              key={i}
              style={{
                width: 3,
                height: h,
                borderRadius: 2,
                backgroundColor: isSpeaking
                  ? "#34d399"
                  : "rgba(52, 211, 153, 0.35)",
              }}
            />
          );
        })}
      </div>
    </div>

    <div style={{ display: "flex", gap: 10 }}>
      {SCENE_BOUNDS.map((b, i) => {
        const pct = interpolate(sec, [b.start, b.end], [0, 100], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              backgroundColor: "rgba(216, 236, 225, 0.14)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                backgroundColor: "#34d399",
              }}
            />
          </div>
        );
      })}
    </div>
  </div>
);

export const PartnershipReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const isSpeaking = VOICE_WINDOWS.some(
    (w) => sec >= w.start && sec <= w.end
  );

  // Scene opacities aligned to breath pauses of vo-partnership.mp3
  const s1Op = interpolate(sec, [0, 0.35, 6.67, 7.15], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s2Op = interpolate(sec, [6.9, 7.45, 16.45, 16.85], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s3Op = interpolate(sec, [16.65, 17.0, 20.1, 20.55], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s4Op = interpolate(sec, [20.3, 20.8, 25.0], [0, 1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const s1Rise = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const s2Rise = spring({
    frame: Math.max(0, frame - Math.round(7.1 * fps)),
    fps,
    config: { damping: 18, stiffness: 110 },
  });
  const s3Rise = spring({
    frame: Math.max(0, frame - Math.round(16.75 * fps)),
    fps,
    config: { damping: 18, stiffness: 110 },
  });
  const s4Rise = spring({
    frame: Math.max(0, frame - Math.round(20.45 * fps)),
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#040b08",
        fontFamily: FONT_STACK,
        overflow: "hidden",
      }}
    >
      {/* Audio: Exact Partner Voiceover + Ducked Ambient Bed */}
      <Audio src={staticFile("vo-partnership.mp3")} volume={1} />
      <Audio
        src={staticFile("eplug-sfx.wav")}
        volume={isSpeaking ? 0.08 : 0.22}
      />

      <GridBackdrop />
      <TopHeader />

      {/* SCENE 1 (0 - 7.1s): Partner Invite + Text from Voice + Target Partners */}
      {s1Op > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 230,
            left: 56,
            right: 56,
            opacity: s1Op,
            transform: `translateY(${interpolate(s1Rise, [0, 1], [32, 0])}px)`,
          }}
        >
          <PillBadge text="EPLUG ХАМТЫН АЖИЛЛАГАА · 01 / 04" />
          <div
            style={{
              fontSize: 72,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              color: "#f8fafc",
              marginBottom: 30,
            }}
          >
            Програм хангамж,
            <br />
            үйлчилгээний
            <br />
            <span style={{ color: "#34d399" }}>байгууллагуудыг</span>
            <br />
            урьж байна.
          </div>

          <div
            style={{
              padding: "26px 30px",
              borderRadius: 24,
              backgroundColor: "rgba(13, 31, 23, 0.85)",
              border: "1px solid rgba(52, 211, 153, 0.32)",
              marginBottom: 24,
            }}
          >
            <div
              style={{
                fontSize: 26,
                fontWeight: 600,
                lineHeight: 1.4,
                color: "#d8ece1",
              }}
            >
              Бид бусад програм хангамж, үйлчилгээний байгууллагуудыг{" "}
              <span style={{ color: "#34d399", fontWeight: 800 }}>
                И-плаг платформтой
              </span>{" "}
              хамтран ажиллахыг урьж байна.
            </div>
          </div>

          <div style={{ display: "flex", gap: 14, marginBottom: 28 }}>
            {["REST API", "OCPP 1.6 / 2.0", "Webhooks"].map((tag) => (
              <div
                key={tag}
                style={{
                  padding: "11px 20px",
                  borderRadius: 14,
                  backgroundColor: "rgba(21, 101, 63, 0.25)",
                  border: "1px solid rgba(52, 211, 153, 0.35)",
                  fontFamily: MONO_FONT,
                  fontSize: 19,
                  fontWeight: 700,
                  color: "#34d399",
                }}
              >
                {tag}
              </div>
            ))}
          </div>

          {/* Lower Partner Pillars */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              {
                num: "01",
                title: "Програм хангамж & Апп",
                desc: "Газрын зураг, хайлт, захиалгын API шууд холбох",
              },
              {
                num: "02",
                title: "Үйлчилгээний байгууллагууд",
                desc: "Төлбөр тооцоо, лояалти, авто үйлчилгээтэй уялдах",
              },
              {
                num: "03",
                title: "Станц эзэмшигчид",
                desc: "Нэгдсэн сүлжээнд холбогдож ачааллаа өсгөх",
              },
            ].map((p) => (
              <div
                key={p.num}
                style={{
                  padding: "20px 26px",
                  borderRadius: 20,
                  backgroundColor: "rgba(13, 31, 23, 0.72)",
                  border: "1px solid rgba(52, 211, 153, 0.22)",
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                }}
              >
                <span
                  style={{
                    fontFamily: MONO_FONT,
                    fontSize: 22,
                    fontWeight: 800,
                    color: "#34d399",
                  }}
                >
                  {p.num}
                </span>
                <div>
                  <div style={{ fontSize: 25, fontWeight: 800, color: "#f8fafc" }}>
                    {p.title}
                  </div>
                  <div style={{ fontSize: 19, color: "#9fb5a9", marginTop: 2 }}>
                    {p.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SCENE 2 (7.1 - 16.75s): Live Partner API Docs & Code Example + Text from Voice */}
      {s2Op > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 210,
            left: 56,
            right: 56,
            opacity: s2Op,
            transform: `translateY(${interpolate(s2Rise, [0, 1], [32, 0])}px)`,
          }}
        >
          <PillBadge text="API DOCUMENTATION · 02 / 04" />
          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              color: "#f8fafc",
              marginBottom: 28,
            }}
          >
            Жолооч та{" "}
            <span style={{ color: "#34d399" }}>И-плаг апп</span>-аар
            <br />
            хамгийн ойр цэнэглэгчийг
            <br />
            хялбархан олно.
          </div>

          {/* Code & API Docs Card */}
          <div
            style={{
              borderRadius: 24,
              backgroundColor: "#07140f",
              border: "1px solid rgba(52, 211, 153, 0.38)",
              overflow: "hidden",
              marginBottom: 24,
              boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
            }}
          >
            <div
              style={{
                padding: "16px 26px",
                backgroundColor: "rgba(13, 31, 23, 0.95)",
                borderBottom: "1px solid rgba(52, 211, 153, 0.22)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 19,
                  fontWeight: 700,
                  color: "#34d399",
                }}
              >
                GET /v1/stations/nearby
              </span>
              <span
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 16,
                  padding: "4px 12px",
                  borderRadius: 8,
                  backgroundColor: "rgba(52, 211, 153, 0.16)",
                  color: "#34d399",
                }}
              >
                200 OK
              </span>
            </div>

            <pre
              style={{
                margin: 0,
                padding: "26px 28px",
                fontFamily: MONO_FONT,
                fontSize: 21,
                lineHeight: 1.55,
                color: "#d8ece1",
                whiteSpace: "pre-wrap",
              }}
            >
              <span style={{ color: "#9fb5a9" }}>{"// Request\n"}</span>
              {"fetch("}
              <span style={{ color: "#34d399" }}>
                {'"https://api.eplug.mn/v1/stations/nearby"'}
              </span>
              {", {\n  headers: { "}
              <span style={{ color: "#34d399" }}>{'"Authorization"'}</span>
              {": "}
              <span style={{ color: "#f8fafc" }}>{'"Bearer <KEY>"'}</span>
              {" }\n});\n\n"}
              <span style={{ color: "#9fb5a9" }}>{"// Response\n"}</span>
              {"{\n  "}
              <span style={{ color: "#34d399" }}>{'"station"'}</span>
              {": "}
              <span style={{ color: "#f8fafc" }}>{'"Zaisan Hill East"'}</span>
              {",\n  "}
              <span style={{ color: "#34d399" }}>{'"power_kw"'}</span>
              {": "}
              <span style={{ color: "#f8fafc" }}>{"120"}</span>
              {",\n  "}
              <span style={{ color: "#34d399" }}>{'"connectors"'}</span>
              {": ["}
              <span style={{ color: "#f8fafc" }}>{'"GB/T", "CCS2"'}</span>
              {"],\n  "}
              <span style={{ color: "#34d399" }}>{'"status"'}</span>
              {": "}
              <span style={{ color: "#34d399" }}>{'"AVAILABLE"'}</span>
              {"\n}"}
            </pre>
          </div>

          <div style={{ display: "flex", gap: 18, marginBottom: 20 }}>
            <div
              style={{
                flex: 1,
                padding: "22px 24px",
                borderRadius: 20,
                backgroundColor: "rgba(13, 31, 23, 0.85)",
                border: "1px solid rgba(52, 211, 153, 0.28)",
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 700, color: "#34d399", marginBottom: 6 }}>
                REAL-TIME ТӨЛӨВ
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#f8fafc" }}>
                Сул буу, чадал шууд
              </div>
            </div>
            <div
              style={{
                flex: 1,
                padding: "22px 24px",
                borderRadius: 20,
                backgroundColor: "rgba(13, 31, 23, 0.85)",
                border: "1px solid rgba(52, 211, 153, 0.28)",
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 700, color: "#34d399", marginBottom: 6 }}>
                SDK &amp; DOCS
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#f8fafc" }}>
                Хялбар, хурдан холболт
              </div>
            </div>
          </div>

          {/* API Reliability Metrics Strip */}
          <div
            style={{
              padding: "22px 28px",
              borderRadius: 22,
              backgroundColor: "rgba(7, 20, 15, 0.9)",
              border: "1px solid rgba(52, 211, 153, 0.24)",
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 18,
            }}
          >
            {[
              { k: "RESPONSE", v: "< 45ms" },
              { k: "UPTIME SLA", v: "99.9%" },
              { k: "PROTOCOL", v: "OCPP 2.0.1" },
            ].map((m) => (
              <div key={m.k}>
                <div
                  style={{
                    fontFamily: MONO_FONT,
                    fontSize: 15,
                    color: "#9fb5a9",
                    marginBottom: 4,
                  }}
                >
                  {m.k}
                </div>
                <div
                  style={{
                    fontFamily: MONO_FONT,
                    fontSize: 26,
                    fontWeight: 800,
                    color: "#34d399",
                  }}
                >
                  {m.v}
                </div>
              </div>
            ))}
          </div>

          {/* Webhook Event Preview */}
          <div
            style={{
              padding: "20px 26px",
              borderRadius: 20,
              backgroundColor: "rgba(13, 31, 23, 0.68)",
              border: "1px solid rgba(52, 211, 153, 0.22)",
              fontFamily: MONO_FONT,
              fontSize: 18,
              color: "#d8ece1",
              lineHeight: 1.5,
            }}
          >
            <span style={{ color: "#34d399", fontWeight: 700 }}>
              WEBHOOK · event:
            </span>{" "}
            {`"connector.available" → Таны системд шууд мэдэгдэнэ`}
          </div>
        </div>
      )}

      {/* SCENE 3 (16.75 - 20.45s): Seamless Charging Anywhere + Partner Integration */}
      {s3Op > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 260,
            left: 56,
            right: 56,
            opacity: s3Op,
            transform: `translateY(${interpolate(s3Rise, [0, 1], [32, 0])}px)`,
          }}
        >
          <PillBadge text="INTEGRATION FLOW · 03 / 04" />
          <div
            style={{
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: "#f8fafc",
              marginBottom: 40,
            }}
          >
            Хүссэн газраа
            <br />
            автомашинаа{" "}
            <span style={{ color: "#34d399" }}>цэнэглэх</span>
            <br />
            боломжтой болно.
          </div>

          {[
            {
              step: "01 · AUTH & DISCOVERY",
              title: "Таны апп доторх газрын зураг",
              desc: "Eplug API-аар ойролцоох бүх станцыг шууд харуулна",
            },
            {
              step: "02 · REMOTE SESSION",
              title: "POST /v1/sessions/start",
              desc: "Апп болон системээс цэнэглэлтийг удирдах боломж",
            },
            {
              step: "03 · BILLING WEBHOOK",
              title: "Автомат төлбөр ба баримт",
              desc: "QPay, байгууллагын биллингтэй шууд уялдана",
            },
          ].map((row, i) => (
            <div
              key={i}
              style={{
                padding: "26px 30px",
                borderRadius: 22,
                backgroundColor: "rgba(13, 31, 23, 0.88)",
                border: "1px solid rgba(52, 211, 153, 0.32)",
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#34d399",
                  marginBottom: 8,
                }}
              >
                {row.step}
              </div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 800,
                  color: "#f8fafc",
                  marginBottom: 6,
                }}
              >
                {row.title}
              </div>
              <div style={{ fontSize: 22, color: "#9fb5a9" }}>{row.desc}</div>
            </div>
          ))}

          {/* Architecture Flow Card */}
          <div
            style={{
              marginTop: 12,
              padding: "28px 30px",
              borderRadius: 24,
              backgroundColor: "rgba(21, 101, 63, 0.22)",
              border: "1px solid rgba(52, 211, 153, 0.38)",
            }}
          >
            <div
              style={{
                fontFamily: MONO_FONT,
                fontSize: 16,
                fontWeight: 700,
                color: "#34d399",
                marginBottom: 18,
              }}
            >
              SYSTEM ARCHITECTURE
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontFamily: MONO_FONT,
                fontSize: 20,
                fontWeight: 800,
                color: "#f8fafc",
              }}
            >
              <span
                style={{
                  padding: "12px 18px",
                  borderRadius: 12,
                  backgroundColor: "rgba(13,31,23,0.9)",
                  border: "1px solid rgba(52,211,153,0.3)",
                }}
              >
                ТАНЫ АПП
              </span>
              <span style={{ color: "#34d399" }}>→</span>
              <span
                style={{
                  padding: "12px 18px",
                  borderRadius: 12,
                  backgroundColor: "#15653f",
                  border: "1px solid #34d399",
                }}
              >
                EPLUG API
              </span>
              <span style={{ color: "#34d399" }}>→</span>
              <span
                style={{
                  padding: "12px 18px",
                  borderRadius: 12,
                  backgroundColor: "rgba(13,31,23,0.9)",
                  border: "1px solid rgba(52,211,153,0.3)",
                }}
              >
                EV СТАНЦ
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SCENE 4 (20.45 - 25.0s): Finale Card + Onboarding Steps */}
      {s4Op > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 380,
            left: 56,
            right: 56,
            opacity: s4Op,
            transform: `scale(${interpolate(s4Rise, [0, 1], [0.94, 1])})`,
          }}
        >
          <div
            style={{
              padding: "56px 44px",
              borderRadius: 32,
              backgroundColor: "rgba(13, 31, 23, 0.94)",
              border: "1px solid rgba(52, 211, 153, 0.48)",
              textAlign: "center",
              boxShadow: "0 24px 80px rgba(16, 185, 129, 0.18)",
              marginBottom: 28,
            }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.2em",
                color: "#34d399",
                marginBottom: 18,
              }}
            >
              И-ПЛАГ · PARTNER ECOSYSTEM
            </div>
            <div
              style={{
                fontSize: 102,
                fontWeight: 900,
                letterSpacing: "-0.04em",
                color: "#f8fafc",
                lineHeight: 1,
                marginBottom: 26,
              }}
            >
              eplug<span style={{ color: "#34d399" }}>.mn</span>
            </div>
            <div
              style={{
                fontSize: 34,
                fontWeight: 800,
                color: "#d8ece1",
                marginBottom: 34,
              }}
            >
              Цэнэглэх ирээдүйг хамтдаа бүтээе.
            </div>

            <div
              style={{
                borderTop: "1px solid rgba(52, 211, 153, 0.25)",
                paddingTop: 26,
                display: "flex",
                justifyContent: "space-between",
                fontSize: 21,
                fontWeight: 700,
              }}
            >
              <span style={{ color: "#34d399", fontFamily: MONO_FONT }}>
                api.eplug.mn/docs
              </span>
              <span style={{ color: "#f8fafc" }}>info@eplug.mn</span>
              <span style={{ color: "#9fb5a9" }}>7707-2707</span>
            </div>
          </div>

          {/* Partner Onboarding 3-Step Strip */}
          <div style={{ display: "flex", gap: 16 }}>
            {[
              { n: "01", t: "API түлхүүр авах" },
              { n: "02", t: "Sandbox туршилт" },
              { n: "03", t: "Шууд ашиглалтад" },
            ].map((s) => (
              <div
                key={s.n}
                style={{
                  flex: 1,
                  padding: "22px 20px",
                  borderRadius: 20,
                  backgroundColor: "rgba(13, 31, 23, 0.78)",
                  border: "1px solid rgba(52, 211, 153, 0.26)",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: MONO_FONT,
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#34d399",
                    marginBottom: 6,
                  }}
                >
                  {s.n}
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: "#f8fafc" }}>
                  {s.t}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <SegmentedProgress sec={sec} isSpeaking={isSpeaking} />
    </AbsoluteFill>
  );
};

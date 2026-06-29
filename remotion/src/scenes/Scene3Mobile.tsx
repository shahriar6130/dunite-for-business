import React from "react";
import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, Img, staticFile } from "remotion";
import { PhoneMockup, Pill, uiSans, uiMono } from "../components/UI";
import { T } from "../components/tokens";

// Scene 3 — Distribution across 5 surfaces
export const Scene3Mobile: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = spring({ frame: frame - 2, fps, config: { damping: 200 } });
  const head = spring({ frame: frame - 10, fps, config: { damping: 200 } });
  const phone = spring({ frame: frame - 22, fps, config: { damping: 14, stiffness: 80 } });
  const float = Math.sin(frame / 30) * 6;

  return (
    <AbsoluteFill style={{ fontFamily: uiSans, padding: 80, flexDirection: "row" }}>
      {/* left text */}
      <div style={{ flex: 1, paddingRight: 60, alignSelf: "center" }}>
        <div
          style={{
            opacity: label,
            fontFamily: uiMono,
            fontSize: 13,
            letterSpacing: 4,
            color: T.red,
            textTransform: "uppercase",
          }}
        >
          02 · Distribution
        </div>
        <div
          style={{
            opacity: head,
            transform: `translateY(${(1 - head) * 30}px)`,
            marginTop: 16,
            fontSize: 72,
            fontWeight: 600,
            color: T.ink,
            letterSpacing: -3,
            lineHeight: 1.0,
          }}
        >
          One post.
          <br />
          <span
            style={{
              background: T.gradRed,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Five surfaces.
          </span>
        </div>
        <div
          style={{
            opacity: head,
            marginTop: 22,
            fontSize: 19,
            color: T.inkSoft,
            maxWidth: 500,
            lineHeight: 1.55,
          }}
        >
          Every job posting is auto-distributed across the entire DUNITE network — no
          extra work, no extra cost.
        </div>

        <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { n: "DUNITE Web Portal", sub: "100k+ student profiles", d: 30 },
            { n: "DUNITE Mobile App", sub: "Push + in-app feed", d: 42 },
            { n: "Facebook · Official Page", sub: "Verified DU community", d: 54 },
            { n: "Facebook · DU Groups", sub: "Departmental groups", d: 66 },
            { n: "Targeted Alumni Email", sub: "Filtered by year & dept", d: 78 },
          ].map((c) => {
            const s = spring({ frame: frame - c.d, fps, config: { damping: 200 } });
            return (
              <div
                key={c.n}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  opacity: s,
                  transform: `translateX(${(1 - s) * -20}px)`,
                  padding: "10px 14px",
                  borderRadius: 12,
                  background: T.surface,
                  border: `1px solid ${T.border}`,
                  boxShadow: "0 1px 2px rgba(20,20,28,0.03)",
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    background: T.redSoft,
                    border: `1px solid rgba(215,38,56,0.3)`,
                    color: T.red,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  ✓
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ color: T.ink, fontSize: 15, fontWeight: 600 }}>{c.n}</div>
                  <div style={{ color: T.inkMute, fontSize: 12 }}>{c.sub}</div>
                </div>
                <Pill bg={T.redSoft} color={T.red}>
                  live
                </Pill>
              </div>
            );
          })}
        </div>
      </div>

      {/* right — phone with floating cards */}
      <div
        style={{
          width: 700,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            transform: `translateY(${(1 - phone) * 80 + float}px) scale(${0.85 + phone * 0.15})`,
            opacity: phone,
          }}
        >
          <PhoneMockup width={360} height={740}>
            <div style={{ padding: 18, paddingTop: 56, background: T.surface, height: "100%" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 18,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Img src={staticFile("images/dunite-logo.png")} style={{ width: 26, height: 26 }} />
                  <span style={{ color: T.ink, fontWeight: 700, fontSize: 18, letterSpacing: -0.5 }}>
                    DUNITE
                  </span>
                </div>
                <Pill bg={T.redSoft} color={T.red}>
                  3 new
                </Pill>
              </div>

              {[
                { co: "bKash", role: "SWE Intern", tag: "Internship", d: 55 },
                { co: "Pathao", role: "Product Designer", tag: "Full-time", d: 70 },
                { co: "Grameenphone", role: "Data Analyst", tag: "Full-time", d: 85 },
              ].map((j) => {
                const s = spring({ frame: frame - j.d, fps, config: { damping: 14 } });
                return (
                  <div
                    key={j.co}
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      background: T.surface,
                      border: `1px solid ${T.border}`,
                      marginBottom: 10,
                      opacity: s,
                      transform: `translateY(${(1 - s) * 30}px)`,
                      boxShadow: "0 1px 3px rgba(20,20,28,0.05)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 8,
                          background: T.gradRed,
                          color: "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 700,
                          fontSize: 14,
                        }}
                      >
                        {j.co[0]}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ color: T.ink, fontSize: 13, fontWeight: 600 }}>{j.role}</div>
                        <div style={{ color: T.inkMute, fontSize: 11 }}>{j.co}</div>
                      </div>
                      <Pill>{j.tag}</Pill>
                    </div>
                  </div>
                );
              })}
            </div>
          </PhoneMockup>
        </div>

        {/* floating notification cards */}
        {[
          { x: -240, y: -160, d: 50, txt: "New: SWE Intern", sub: "bKash · just now" },
          { x: 190, y: -80, d: 70, txt: "47 applied", sub: "in last 2 hours" },
          { x: -200, y: 220, d: 95, txt: "Featured on FB", sub: "12.4k reach" },
        ].map((n, i) => {
          const s = spring({ frame: frame - n.d, fps, config: { damping: 14 } });
          const bob = Math.sin((frame - n.d) / 24 + i) * 6;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: `translate(calc(-50% + ${n.x}px), calc(-50% + ${n.y + bob}px)) scale(${0.5 + s * 0.5})`,
                opacity: s,
                padding: "12px 16px",
                borderRadius: 14,
                background: T.surface,
                border: `1px solid ${T.border}`,
                boxShadow: T.shadowSoft,
                minWidth: 180,
              }}
            >
              <div
                style={{
                  color: T.ink,
                  fontSize: 13,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.red }} />
                {n.txt}
              </div>
              <div
                style={{
                  color: T.inkMute,
                  fontSize: 11,
                  marginTop: 4,
                  fontFamily: uiMono,
                }}
              >
                {n.sub}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

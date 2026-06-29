import React from "react";
import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, Img, staticFile } from "remotion";
import { BrowserWindow, TypingText, Pill, uiSans, uiMono } from "../components/UI";
import { T } from "../components/tokens";

// Scene 2 — Post a Job in seconds
export const Scene2Dashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = spring({ frame: frame - 2, fps, config: { damping: 200 } });
  const head = spring({ frame: frame - 10, fps, config: { damping: 200 } });
  const win = spring({ frame: frame - 20, fps, config: { damping: 200, stiffness: 80 } });

  const fieldFocus = (delay: number) =>
    spring({ frame: frame - delay, fps, config: { damping: 200 } });

  const toastIn = spring({ frame: frame - 140, fps, config: { damping: 12 } });

  return (
    <AbsoluteFill style={{ fontFamily: uiSans, padding: 80 }}>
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
        01 · Post a job
      </div>
      <div
        style={{
          opacity: head,
          transform: `translateY(${(1 - head) * 20}px)`,
          marginTop: 14,
          fontSize: 56,
          fontWeight: 600,
          color: T.ink,
          letterSpacing: -2,
          lineHeight: 1.05,
          maxWidth: 1100,
        }}
      >
        Create a job post in{" "}
        <span
          style={{
            background: T.gradRed,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          under 60 seconds
        </span>
        .
      </div>

      <div
        style={{
          marginTop: 40,
          display: "flex",
          justifyContent: "center",
          transform: `translateY(${(1 - win) * 60}px) scale(${0.96 + win * 0.04})`,
          opacity: win,
        }}
      >
        <BrowserWindow url="business.dunite.app/jobs/new" width={1500} height={640}>
          <div style={{ display: "flex", height: "100%", color: T.ink }}>
            {/* sidebar */}
            <div
              style={{
                width: 230,
                background: T.surfaceAlt,
                borderRight: `1px solid ${T.border}`,
                padding: 20,
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
                <Img src={staticFile("images/dunite-logo.png")} style={{ width: 26, height: 26 }} />
                <span style={{ color: T.ink, fontWeight: 700, fontSize: 14, letterSpacing: -0.3 }}>
                  DUNITE
                </span>
                <span style={{ color: T.inkMute, fontSize: 11, marginLeft: 2 }}>· Business</span>
              </div>
              {["Dashboard", "Jobs", "Clubs", "Sponsorships", "Insights", "Team"].map((m) => {
                const active = m === "Jobs";
                return (
                  <div
                    key={m}
                    style={{
                      padding: "9px 12px",
                      borderRadius: 8,
                      fontSize: 13,
                      color: active ? T.red : T.inkSoft,
                      background: active ? T.redSoft : "transparent",
                      border: active ? `1px solid rgba(215,38,56,0.2)` : "1px solid transparent",
                      fontWeight: active ? 600 : 500,
                    }}
                  >
                    {m}
                  </div>
                );
              })}
            </div>

            {/* main editor */}
            <div style={{ flex: 1, padding: 32, overflow: "hidden", background: T.surface }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 22,
                }}
              >
                <div style={{ color: T.ink, fontSize: 18, fontWeight: 600 }}>New Job Post</div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Pill>Draft saved</Pill>
                  <div
                    style={{
                      padding: "8px 18px",
                      borderRadius: 999,
                      background: T.gradRed,
                      color: "white",
                      fontSize: 13,
                      fontWeight: 600,
                      boxShadow: T.shadowRed,
                    }}
                  >
                    Publish →
                  </div>
                </div>
              </div>

              <Field label="Role" focus={fieldFocus(35)}>
                <TypingText
                  text="Software Engineer — Intern"
                  startFrame={42}
                  charsPerFrame={0.7}
                  style={{ color: T.ink, fontSize: 20, fontWeight: 500 }}
                />
              </Field>

              <Field label="Company" focus={fieldFocus(70)}>
                <TypingText
                  text="bKash Limited"
                  startFrame={76}
                  charsPerFrame={0.7}
                  style={{ color: T.ink, fontSize: 18 }}
                />
              </Field>

              {/* Targeting chips */}
              <div style={{ marginTop: 18 }}>
                <div
                  style={{
                    fontFamily: uiMono,
                    fontSize: 11,
                    letterSpacing: 2,
                    color: T.inkMute,
                    marginBottom: 8,
                    textTransform: "uppercase",
                  }}
                >
                  Target Audience
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {[
                    { l: "CSE", d: 100 },
                    { l: "EEE", d: 108 },
                    { l: "IIT", d: 116 },
                    { l: "Alumni · 2020–24", d: 124 },
                    { l: "Final year", d: 132 },
                  ].map((c) => {
                    const s = spring({ frame: frame - c.d, fps, config: { damping: 12 } });
                    return (
                      <div
                        key={c.l}
                        style={{
                          opacity: s,
                          transform: `scale(${0.6 + s * 0.4})`,
                          padding: "6px 14px",
                          borderRadius: 999,
                          background: T.redSoft,
                          color: T.redDeep,
                          border: `1px solid rgba(215,38,56,0.25)`,
                          fontSize: 13,
                          fontWeight: 500,
                        }}
                      >
                        {c.l}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Distribution toggles */}
              <div
                style={{
                  marginTop: 22,
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 10,
                }}
              >
                {[
                  { name: "Web · Portal", d: 95 },
                  { name: "Mobile App", d: 100 },
                  { name: "Official FB", d: 105 },
                  { name: "DU Groups", d: 110 },
                  { name: "Alumni Email", d: 115 },
                  { name: "Loading Screen", d: 120 },
                ].map((c) => {
                  const on = spring({ frame: frame - c.d, fps, config: { damping: 200 } });
                  return (
                    <div
                      key={c.name}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "10px 14px",
                        borderRadius: 10,
                        background: T.surfaceAlt,
                        border: `1px solid ${T.border}`,
                      }}
                    >
                      <span style={{ fontSize: 13, color: T.ink, fontWeight: 500 }}>{c.name}</span>
                      <div
                        style={{
                          width: 32,
                          height: 18,
                          borderRadius: 999,
                          background: on > 0.5 ? T.red : "rgba(20,20,28,0.12)",
                          position: "relative",
                        }}
                      >
                        <div
                          style={{
                            position: "absolute",
                            top: 2,
                            left: 2 + on * 13,
                            width: 14,
                            height: 14,
                            borderRadius: "50%",
                            background: "white",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* success toast */}
          <div
            style={{
              position: "absolute",
              right: 24,
              bottom: 24,
              padding: "14px 18px",
              borderRadius: 14,
              background: T.surface,
              border: `1px solid rgba(40,180,90,0.4)`,
              boxShadow: "0 20px 50px -10px rgba(40,180,90,0.25)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              opacity: toastIn,
              transform: `translateY(${(1 - toastIn) * 30}px)`,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "rgba(40,180,90,0.15)",
                color: "#1F9D55",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              ✓
            </div>
            <div>
              <div style={{ color: T.ink, fontSize: 13, fontWeight: 600 }}>Published</div>
              <div style={{ color: T.inkSoft, fontSize: 11 }}>Distributed to 5 channels</div>
            </div>
          </div>
        </BrowserWindow>
      </div>
    </AbsoluteFill>
  );
};

const Field: React.FC<{ label: string; focus: number; children: React.ReactNode }> = ({
  label,
  focus,
  children,
}) => {
  return (
    <div style={{ marginTop: 14 }}>
      <div
        style={{
          fontFamily: uiMono,
          fontSize: 11,
          letterSpacing: 2,
          color: T.inkMute,
          marginBottom: 6,
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
      <div
        style={{
          padding: "12px 14px",
          borderRadius: 10,
          background: T.surface,
          border: `1px solid rgba(215,38,56,${0.15 + focus * 0.5})`,
          boxShadow: focus > 0.2 ? `0 0 0 4px rgba(215,38,56,${focus * 0.1})` : "none",
        }}
      >
        {children}
      </div>
    </div>
  );
};

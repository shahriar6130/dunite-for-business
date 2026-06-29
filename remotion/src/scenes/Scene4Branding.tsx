import React from "react";
import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, Img, staticFile } from "remotion";
import { BrowserWindow, PhoneMockup, Pill, uiSans, uiMono } from "../components/UI";
import { T } from "../components/tokens";

// Scene 4 — Employer branding: your logo placed across the DUNITE app + website
export const Scene4Branding: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = spring({ frame: frame - 2, fps, config: { damping: 200 } });
  const head = spring({ frame: frame - 10, fps, config: { damping: 200 } });
  const browser = spring({ frame: frame - 24, fps, config: { damping: 14, stiffness: 80 } });
  const phone = spring({ frame: frame - 48, fps, config: { damping: 14, stiffness: 80 } });

  // Partner logos (using DUNITE mark as placeholder — represents YOUR brand)
  const partners = ["bKash", "Pathao", "GP", "Brac", "Daraz", "Robi"];

  return (
    <AbsoluteFill style={{ fontFamily: uiSans, padding: 70 }}>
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
        03 · Employer branding
      </div>
      <div
        style={{
          opacity: head,
          transform: `translateY(${(1 - head) * 20}px)`,
          marginTop: 14,
          fontSize: 54,
          fontWeight: 600,
          color: T.ink,
          letterSpacing: -2,
          lineHeight: 1.05,
          maxWidth: 1300,
        }}
      >
        Your logo, on every surface students{" "}
        <span
          style={{
            background: T.gradRed,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          already trust
        </span>
        .
      </div>
      <div
        style={{
          opacity: head,
          marginTop: 12,
          fontSize: 18,
          color: T.inkSoft,
          maxWidth: 900,
        }}
      >
        Featured partner placement across the DUNITE website and mobile app — built-in brand
        recall, not just a job board.
      </div>

      <div
        style={{
          marginTop: 36,
          display: "grid",
          gridTemplateColumns: "1.55fr 1fr",
          gap: 40,
          alignItems: "center",
          flex: 1,
        }}
      >
        {/* Browser: website with partners section */}
        <div
          style={{
            transform: `translateX(${(1 - browser) * -40}px) scale(${0.96 + browser * 0.04})`,
            opacity: browser,
          }}
        >
          <BrowserWindow url="business.dunite.app" width={1080} height={580}>
            <div style={{ padding: 32, height: "100%", display: "flex", flexDirection: "column" }}>
              {/* nav */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 28,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Img
                    src={staticFile("images/dunite-logo.png")}
                    style={{ width: 28, height: 28 }}
                  />
                  <span style={{ color: T.ink, fontWeight: 700, fontSize: 16 }}>DUNITE</span>
                </div>
                <div style={{ display: "flex", gap: 22, fontSize: 13, color: T.inkSoft }}>
                  <span>Jobs</span>
                  <span>Partners</span>
                  <span>Clubs</span>
                  <span>About</span>
                </div>
                <div
                  style={{
                    padding: "6px 14px",
                    borderRadius: 999,
                    background: T.gradRed,
                    color: "white",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  For Business
                </div>
              </div>

              {/* trusted by */}
              <div
                style={{
                  fontFamily: uiMono,
                  fontSize: 11,
                  letterSpacing: 3,
                  color: T.inkMute,
                  textTransform: "uppercase",
                  marginBottom: 14,
                }}
              >
                Trusted by leading employers
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(6, 1fr)",
                  gap: 12,
                  marginBottom: 24,
                }}
              >
                {partners.map((p, i) => {
                  const s = spring({
                    frame: frame - 40 - i * 6,
                    fps,
                    config: { damping: 14 },
                  });
                  return (
                    <div
                      key={p}
                      style={{
                        opacity: s,
                        transform: `scale(${0.7 + s * 0.3})`,
                        height: 60,
                        borderRadius: 12,
                        background: T.surfaceAlt,
                        border: `1px solid ${T.border}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: T.inkSoft,
                        fontWeight: 700,
                        fontSize: 14,
                        letterSpacing: -0.3,
                      }}
                    >
                      {p}
                    </div>
                  );
                })}
              </div>

              {/* featured employer card */}
              <div
                style={{
                  marginTop: "auto",
                  borderRadius: 16,
                  background: T.gradRedSoft,
                  border: `1px solid rgba(215,38,56,0.18)`,
                  padding: 22,
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                }}
              >
                <div
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: 14,
                    background: T.surface,
                    border: `1px solid ${T.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    boxShadow: T.shadowSoft,
                  }}
                >
                  <Img
                    src={staticFile("images/dunite-logo.png")}
                    style={{ width: 46, height: 46 }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ color: T.ink, fontSize: 18, fontWeight: 700 }}>Your Company</div>
                    <Pill bg="rgba(215,38,56,0.15)" color={T.red}>
                      Featured Partner
                    </Pill>
                  </div>
                  <div style={{ color: T.inkSoft, fontSize: 13, marginTop: 4 }}>
                    Hiring 12 roles · Logo placement · Verified by DUNITE
                  </div>
                </div>
                <div
                  style={{
                    padding: "10px 18px",
                    borderRadius: 999,
                    background: T.gradRed,
                    color: "white",
                    fontSize: 13,
                    fontWeight: 600,
                    boxShadow: T.shadowRed,
                  }}
                >
                  View Profile
                </div>
              </div>
            </div>
          </BrowserWindow>
        </div>

        {/* Phone: app sponsor banner */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            transform: `translateX(${(1 - phone) * 40}px) scale(${0.85 + phone * 0.15})`,
            opacity: phone,
          }}
        >
          <PhoneMockup width={320} height={660}>
            <div style={{ padding: 16, paddingTop: 54, background: T.surface, height: "100%" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 14,
                }}
              >
                <span style={{ color: T.ink, fontWeight: 700, fontSize: 18 }}>Discover</span>
                <Pill>For you</Pill>
              </div>

              {/* Sponsored banner — YOUR logo */}
              <div
                style={{
                  borderRadius: 16,
                  background: T.gradRed,
                  padding: 16,
                  color: "white",
                  marginBottom: 12,
                  position: "relative",
                  overflow: "hidden",
                  boxShadow: T.shadowRed,
                }}
              >
                <div
                  style={{
                    fontFamily: uiMono,
                    fontSize: 9,
                    letterSpacing: 2,
                    opacity: 0.8,
                    textTransform: "uppercase",
                  }}
                >
                  Sponsored
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    marginTop: 6,
                    lineHeight: 1.2,
                  }}
                >
                  Your Company is hiring DU talent
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      background: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Img
                      src={staticFile("images/dunite-logo.png")}
                      style={{ width: 26, height: 26 }}
                    />
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.9 }}>12 open roles · Apply in-app</div>
                </div>
              </div>

              {/* job rows with employer logo */}
              {[
                { r: "Product Manager", co: "Your Company", d: 80 },
                { r: "Data Analyst", co: "Your Company", d: 95 },
                { r: "UX Designer", co: "Your Company", d: 110 },
              ].map((j) => {
                const s = spring({ frame: frame - j.d, fps, config: { damping: 14 } });
                return (
                  <div
                    key={j.r}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: T.surface,
                      border: `1px solid ${T.border}`,
                      marginBottom: 8,
                      opacity: s,
                      transform: `translateY(${(1 - s) * 20}px)`,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 7,
                        background: T.surfaceAlt,
                        border: `1px solid ${T.border}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Img
                        src={staticFile("images/dunite-logo.png")}
                        style={{ width: 20, height: 20 }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ color: T.ink, fontSize: 12, fontWeight: 600 }}>{j.r}</div>
                      <div style={{ color: T.inkMute, fontSize: 10 }}>{j.co}</div>
                    </div>
                    <div
                      style={{
                        color: T.red,
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      Apply →
                    </div>
                  </div>
                );
              })}
            </div>
          </PhoneMockup>
        </div>
      </div>
    </AbsoluteFill>
  );
};

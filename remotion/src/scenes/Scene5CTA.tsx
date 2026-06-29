import React from "react";
import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate, Img, staticFile } from "remotion";
import { uiSans, uiMono, uiSerif } from "../components/UI";
import { T } from "../components/tokens";

export const Scene5CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tag = spring({ frame: frame - 2, fps, config: { damping: 200 } });
  const logo = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 90 } });
  const w1 = spring({ frame: frame - 22, fps, config: { damping: 200 } });
  const w2 = spring({ frame: frame - 36, fps, config: { damping: 200 } });
  const btn = spring({ frame: frame - 56, fps, config: { damping: 12 } });
  const url = spring({ frame: frame - 72, fps, config: { damping: 200 } });
  const pulse = Math.sin(frame / 12) * 0.5 + 0.5;
  const lineW = interpolate(
    spring({ frame: frame - 86, fps, config: { damping: 200 } }),
    [0, 1],
    [0, 720]
  );

  // mini stats
  const stats = [
    { v: "100k+", l: "Students & alumni" },
    { v: "120+", l: "DU clubs" },
    { v: "5×", l: "Distribution surfaces" },
  ];

  return (
    <AbsoluteFill
      style={{
        fontFamily: uiSans,
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      <div
        style={{
          opacity: tag,
          fontFamily: uiMono,
          fontSize: 13,
          letterSpacing: 6,
          color: T.inkSoft,
          textTransform: "uppercase",
          marginBottom: 28,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: T.red,
            boxShadow: `0 0 ${12 + pulse * 14}px rgba(215,38,56,${0.5 + pulse * 0.5})`,
            opacity: 0.6 + pulse * 0.4,
          }}
        />
        Now onboarding founding partners
      </div>

      <Img
        src={staticFile("images/dunite-logo.png")}
        style={{
          width: 110,
          height: 110,
          opacity: logo,
          transform: `scale(${0.5 + logo * 0.5})`,
          filter: "drop-shadow(0 14px 28px rgba(215,38,56,0.3))",
          marginBottom: 18,
        }}
      />

      <div
        style={{
          fontFamily: uiSerif,
          fontSize: 168,
          fontWeight: 600,
          color: T.ink,
          letterSpacing: -8,
          lineHeight: 0.95,
          opacity: w1,
          transform: `translateY(${(1 - w1) * 40}px)`,
        }}
      >
        DUNITE
      </div>
      <div
        style={{
          fontFamily: uiSerif,
          fontStyle: "italic",
          fontSize: 64,
          fontWeight: 500,
          letterSpacing: -2,
          background: T.gradRed,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          lineHeight: 1,
          marginTop: 4,
          opacity: w2,
          transform: `translateY(${(1 - w2) * 30}px)`,
        }}
      >
        for Business
      </div>

      <div
        style={{
          width: lineW,
          height: 1,
          background: `linear-gradient(to right, transparent, ${T.borderStrong}, transparent)`,
          marginTop: 40,
        }}
      />

      <div
        style={{
          marginTop: 28,
          display: "flex",
          gap: 36,
          opacity: btn,
          transform: `translateY(${(1 - btn) * 20}px)`,
        }}
      >
        {stats.map((s) => (
          <div key={s.l} style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: 36,
                fontWeight: 700,
                color: T.ink,
                letterSpacing: -1,
                fontFamily: uiSerif,
              }}
            >
              {s.v}
            </div>
            <div
              style={{
                fontSize: 11,
                color: T.inkMute,
                textTransform: "uppercase",
                letterSpacing: 2,
                marginTop: 4,
                fontFamily: uiMono,
              }}
            >
              {s.l}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 30,
          display: "flex",
          gap: 14,
          alignItems: "center",
          opacity: btn,
          transform: `translateY(${(1 - btn) * 20}px)`,
        }}
      >
        <div
          style={{
            padding: "14px 28px",
            borderRadius: 999,
            background: T.gradRed,
            color: "white",
            fontSize: 16,
            fontWeight: 600,
            boxShadow: T.shadowRed,
          }}
        >
          Start onboarding →
        </div>
        <div
          style={{
            padding: "14px 24px",
            borderRadius: 999,
            background: T.surface,
            border: `1px solid ${T.borderStrong}`,
            color: T.ink,
            fontSize: 16,
            fontWeight: 500,
          }}
        >
          Talk to the team
        </div>
      </div>

      <div
        style={{
          marginTop: 26,
          opacity: url,
          fontFamily: uiMono,
          fontSize: 18,
          letterSpacing: 3,
          color: T.ink,
          padding: "8px 18px",
          borderRadius: 999,
          background: T.surface,
          border: `1px solid ${T.border}`,
          display: "flex",
          alignItems: "center",
          gap: 10,
          boxShadow: T.shadowSoft,
        }}
      >
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: T.red }} />
        business.dunite.app
      </div>
    </AbsoluteFill>
  );
};

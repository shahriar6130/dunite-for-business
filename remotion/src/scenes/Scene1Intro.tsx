import React from "react";
import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate, Img, staticFile } from "remotion";
import { uiSans, uiMono, uiSerif } from "../components/UI";
import { T } from "../components/tokens";

export const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logo = spring({ frame: frame - 2, fps, config: { damping: 14, stiffness: 90 } });
  const ring = spring({ frame: frame - 8, fps, config: { damping: 200 } });
  const dunite = spring({ frame: frame - 22, fps, config: { damping: 200 } });
  const forBiz = spring({ frame: frame - 38, fps, config: { damping: 200 } });
  const tag = spring({ frame: frame - 56, fps, config: { damping: 200 } });
  const lineW = interpolate(
    spring({ frame: frame - 70, fps, config: { damping: 200 } }),
    [0, 1],
    [0, 460]
  );
  const url = spring({ frame: frame - 84, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill style={{ fontFamily: uiSans, justifyContent: "center", alignItems: "center" }}>
      {/* logo with ring */}
      <div style={{ position: "relative", marginBottom: 32 }}>
        <div
          style={{
            position: "absolute",
            inset: -24,
            borderRadius: "50%",
            border: `1px solid ${T.borderStrong}`,
            transform: `scale(${0.6 + ring * 0.4})`,
            opacity: ring * 0.6,
          }}
        />
        <Img
          src={staticFile("images/dunite-logo.png")}
          style={{
            width: 160,
            height: 160,
            opacity: logo,
            transform: `scale(${0.6 + logo * 0.4}) rotate(${(1 - logo) * -10}deg)`,
            filter: "drop-shadow(0 20px 40px rgba(215,38,56,0.25))",
          }}
        />
      </div>

      <div
        style={{
          fontFamily: uiSerif,
          fontSize: 180,
          fontWeight: 600,
          color: T.ink,
          letterSpacing: -8,
          lineHeight: 0.95,
          opacity: dunite,
          transform: `translateY(${(1 - dunite) * 30}px)`,
        }}
      >
        DUNITE
      </div>
      <div
        style={{
          marginTop: 4,
          fontSize: 58,
          fontWeight: 400,
          fontFamily: uiSerif,
          fontStyle: "italic",
          letterSpacing: -1.5,
          background: T.gradRed,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          opacity: forBiz,
          transform: `translateY(${(1 - forBiz) * 20}px)`,
        }}
      >
        for Business
      </div>

      <div
        style={{
          width: lineW,
          height: 1,
          background: `linear-gradient(to right, transparent, ${T.borderStrong}, transparent)`,
          marginTop: 38,
        }}
      />

      <div
        style={{
          opacity: tag,
          transform: `translateY(${(1 - tag) * 10}px)`,
          marginTop: 26,
          fontSize: 22,
          color: T.inkSoft,
          fontWeight: 400,
          letterSpacing: 0.3,
        }}
      >
        The business gateway to <span style={{ color: T.ink, fontWeight: 500 }}>Dhaka University</span>.
      </div>

      <div
        style={{
          opacity: url,
          marginTop: 32,
          padding: "8px 18px",
          borderRadius: 999,
          border: `1px solid ${T.border}`,
          background: T.surface,
          fontFamily: uiMono,
          fontSize: 14,
          color: T.ink,
          letterSpacing: 1,
          display: "flex",
          alignItems: "center",
          gap: 8,
          boxShadow: T.shadowSoft,
        }}
      >
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: T.red }} />
        business.dunite.app
      </div>
    </AbsoluteFill>
  );
};

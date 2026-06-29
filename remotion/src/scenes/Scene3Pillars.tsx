import React from "react";
import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: serif } = loadFraunces("normal", { weights: ["500", "600"] });
const { fontFamily: sans } = loadInter("normal", { weights: ["400", "500", "600"] });

const pillars = [
  { n: "01", t: "Post Jobs", d: "Reach verified DU students and alumni instantly." },
  { n: "02", t: "Partner with Clubs", d: "Co-host events with 120+ active DU societies." },
  { n: "03", t: "Sponsor Moments", d: "Loading-screen branding across app & web." },
];

export const Scene3Pillars: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tag = spring({ frame: frame - 4, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill style={{ fontFamily: sans, padding: 120, justifyContent: "center" }}>
      <div
        style={{
          opacity: tag,
          letterSpacing: 4,
          fontSize: 14,
          fontWeight: 500,
          color: "#B5301E",
          textTransform: "uppercase",
          marginBottom: 24,
        }}
      >
        02 · Everything in One Workspace
      </div>

      <div
        style={{
          fontFamily: serif,
          fontSize: 84,
          fontWeight: 500,
          color: "#1A1A22",
          letterSpacing: -3,
          lineHeight: 1.05,
          marginBottom: 80,
          opacity: spring({ frame: frame - 12, fps, config: { damping: 200 } }),
          transform: `translateY(${(1 - spring({ frame: frame - 12, fps, config: { damping: 200 } })) * 40}px)`,
        }}
      >
        One post.{" "}
        <span style={{ color: "#B5301E", fontStyle: "italic" }}>Five surfaces.</span>
      </div>

      <div style={{ display: "flex", gap: 32 }}>
        {pillars.map((p, i) => {
          const s = spring({ frame: frame - 30 - i * 12, fps, config: { damping: 200 } });
          const hover = Math.sin((frame - 30 - i * 12) / 30) * 4;
          return (
            <div
              key={p.n}
              style={{
                flex: 1,
                padding: 36,
                background: "rgba(255,255,255,0.7)",
                border: "1px solid rgba(26,26,34,0.08)",
                borderRadius: 24,
                backdropFilter: "blur(0)",
                opacity: s,
                transform: `translateY(${(1 - s) * 60 + hover}px)`,
                boxShadow: "0 30px 60px -40px rgba(26,26,34,0.25)",
              }}
            >
              <div
                style={{
                  fontFamily: serif,
                  fontSize: 18,
                  color: "#B5301E",
                  fontWeight: 600,
                  letterSpacing: 2,
                }}
              >
                {p.n}
              </div>
              <div
                style={{
                  marginTop: 24,
                  fontFamily: serif,
                  fontSize: 44,
                  fontWeight: 500,
                  color: "#1A1A22",
                  letterSpacing: -1,
                  lineHeight: 1.1,
                }}
              >
                {p.t}
              </div>
              <div
                style={{
                  marginTop: 16,
                  fontSize: 18,
                  color: "#4A4A55",
                  lineHeight: 1.5,
                }}
              >
                {p.d}
              </div>
              <div
                style={{
                  marginTop: 32,
                  height: 2,
                  width: interpolate(s, [0, 1], [0, 80]),
                  background: "#B5301E",
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

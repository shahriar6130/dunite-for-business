import React from "react";
import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import { uiSans, uiMono } from "../components/UI";

const stats = [
  { k: 100, suffix: "k+", label: "Students & alumni" },
  { k: 120, suffix: "+", label: "DU clubs & societies" },
  { k: 48, suffix: "hr", label: "Avg. approval" },
  { k: 5, suffix: "x", label: "Distribution surfaces" },
];

export const Scene4Stats: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = spring({ frame: frame - 2, fps, config: { damping: 200 } });
  const head = spring({ frame: frame - 10, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill style={{ fontFamily: uiSans, padding: 100, justifyContent: "center" }}>
      <div
        style={{
          opacity: label,
          fontFamily: uiMono,
          fontSize: 13,
          letterSpacing: 4,
          color: "#E04A2D",
          textTransform: "uppercase",
        }}
      >
        03 · By the numbers
      </div>
      <div
        style={{
          opacity: head,
          transform: `translateY(${(1 - head) * 30}px)`,
          marginTop: 16,
          fontSize: 76,
          fontWeight: 600,
          color: "white",
          letterSpacing: -3,
          lineHeight: 1.0,
          marginBottom: 70,
        }}
      >
        A century of scholars.{" "}
        <span style={{ color: "#E04A2D" }}>One network.</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 28 }}>
        {stats.map((s, i) => {
          const appear = spring({
            frame: frame - 26 - i * 8,
            fps,
            config: { damping: 14 },
          });
          const count = spring({
            frame: frame - 30 - i * 8,
            fps,
            config: { damping: 200, stiffness: 60 },
            durationInFrames: 50,
          });
          const value = Math.round(s.k * count);
          const barW = interpolate(count, [0, 1], [0, 100]);

          return (
            <div
              key={s.label}
              style={{
                opacity: appear,
                transform: `translateY(${(1 - appear) * 40}px)`,
                padding: 28,
                borderRadius: 20,
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
                border: "1px solid rgba(255,255,255,0.08)",
                boxShadow: "0 30px 60px -30px rgba(0,0,0,0.5)",
              }}
            >
              <div
                style={{
                  fontFamily: uiMono,
                  fontSize: 11,
                  letterSpacing: 2,
                  color: "rgba(255,255,255,0.45)",
                  textTransform: "uppercase",
                }}
              >
                Metric · 0{i + 1}
              </div>
              <div
                style={{
                  marginTop: 18,
                  fontSize: 92,
                  fontWeight: 700,
                  letterSpacing: -5,
                  color: "white",
                  lineHeight: 1,
                  display: "flex",
                  alignItems: "baseline",
                }}
              >
                {value}
                <span style={{ color: "#E04A2D", fontSize: 56, marginLeft: 4 }}>{s.suffix}</span>
              </div>
              <div
                style={{
                  marginTop: 18,
                  height: 4,
                  background: "rgba(255,255,255,0.06)",
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${barW}%`,
                    height: "100%",
                    background: "linear-gradient(90deg,#E04A2D,#B5301E)",
                    boxShadow: "0 0 12px rgba(224,74,45,0.5)",
                  }}
                />
              </div>
              <div
                style={{
                  marginTop: 14,
                  fontSize: 14,
                  color: "rgba(255,255,255,0.7)",
                }}
              >
                {s.label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

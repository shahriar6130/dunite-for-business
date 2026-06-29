import React from "react";
import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig } from "remotion";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: serif } = loadFraunces("normal", { weights: ["500", "600"] });
const { fontFamily: sans } = loadInter("normal", { weights: ["400", "500"] });

export const Scene2Headline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lines = [
    { plain: "Hire from", emph: "" },
    { plain: "Dhaka University's", emph: "" },
    { plain: "", emph: "most trusted" },
    { plain: "network.", emph: "" },
  ];

  const tag = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  const sub = spring({ frame: frame - 90, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        paddingLeft: 160,
        paddingRight: 160,
        fontFamily: sans,
      }}
    >
      <div
        style={{
          opacity: tag,
          transform: `translateY(${(1 - tag) * 8}px)`,
          letterSpacing: 4,
          fontSize: 14,
          fontWeight: 500,
          color: "#B5301E",
          textTransform: "uppercase",
          marginBottom: 36,
        }}
      >
        01 · The Network
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {lines.map((ln, i) => {
          const s = spring({ frame: frame - 16 - i * 10, fps, config: { damping: 200 } });
          const text = ln.emph || ln.plain;
          return (
            <div key={i} style={{ overflow: "hidden", padding: "6px 0" }}>
              <div
                style={{
                  fontFamily: serif,
                  fontSize: 128,
                  fontWeight: 500,
                  color: ln.emph ? "#B5301E" : "#1A1A22",
                  fontStyle: ln.emph ? "italic" : "normal",
                  lineHeight: 1.02,
                  letterSpacing: -4,
                  transform: `translateY(${(1 - s) * 100}px)`,
                  opacity: s,
                }}
              >
                {text}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          opacity: sub,
          transform: `translateY(${(1 - sub) * 8}px)`,
          marginTop: 48,
          fontSize: 24,
          color: "#4A4A55",
          maxWidth: 720,
          lineHeight: 1.5,
        }}
      >
        The official directory and opportunity portal for DU students and alumni.
      </div>
    </AbsoluteFill>
  );
};

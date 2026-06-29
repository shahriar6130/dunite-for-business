import React from "react";
import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: serif } = loadFraunces("normal", { weights: ["500", "600"] });
const { fontFamily: sans } = loadInter("normal", { weights: ["400", "500", "600"] });

export const Scene1Logo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tag = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const letters = "DUNITE".split("");
  const reveal = spring({ frame: frame - 18, fps, config: { damping: 200 } });
  const sub = spring({ frame: frame - 60, fps, config: { damping: 200 } });
  const line = spring({ frame: frame - 45, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", fontFamily: sans }}>
      <div
        style={{
          opacity: tag,
          transform: `translateY(${(1 - tag) * 12}px)`,
          letterSpacing: 6,
          fontSize: 16,
          fontWeight: 500,
          color: "#B5301E",
          textTransform: "uppercase",
          marginBottom: 32,
        }}
      >
        — Now Onboarding Founding Partners
      </div>
      <div style={{ display: "flex", overflow: "hidden", padding: "8px 0" }}>
        {letters.map((l, i) => {
          const s = spring({ frame: frame - 18 - i * 4, fps, config: { damping: 200 } });
          return (
            <span
              key={i}
              style={{
                fontFamily: serif,
                fontSize: 240,
                fontWeight: 600,
                color: "#1A1A22",
                lineHeight: 1,
                letterSpacing: -8,
                display: "inline-block",
                transform: `translateY(${(1 - s) * 80}px)`,
                opacity: s,
              }}
            >
              {l}
            </span>
          );
        })}
      </div>
      <div
        style={{
          width: line * 320,
          height: 2,
          background: "linear-gradient(to right, transparent, #B5301E, transparent)",
          marginTop: 28,
        }}
      />
      <div
        style={{
          opacity: sub,
          transform: `translateY(${(1 - sub) * 10}px)`,
          marginTop: 24,
          fontSize: 22,
          color: "#4A4A55",
          fontWeight: 400,
          letterSpacing: 1,
        }}
      >
        for Business
      </div>
    </AbsoluteFill>
  );
};

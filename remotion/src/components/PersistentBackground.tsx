import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export const PersistentBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const drift = (frame * 0.2) % 72;
  const g1x = interpolate(frame, [0, 700], [width * 0.78, width * 0.55]);
  const g1y = interpolate(frame, [0, 700], [-220, height * 0.2]);
  const g2x = interpolate(frame, [0, 700], [-260, width * 0.25]);
  const g2y = interpolate(frame, [0, 700], [height * 0.95, height * 0.65]);

  return (
    <AbsoluteFill style={{ background: "#FAFAF7", overflow: "hidden" }}>
      {/* faint grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(20,20,28,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,28,0.05) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          backgroundPosition: `${drift}px ${drift}px`,
          maskImage:
            "radial-gradient(ellipse at center, black 35%, transparent 85%)",
        }}
      />
      {/* warm red orb */}
      <div
        style={{
          position: "absolute",
          left: g1x,
          top: g1y,
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(215,38,56,0.18), rgba(215,38,56,0) 60%)",
          filter: "blur(40px)",
        }}
      />
      {/* deep red orb */}
      <div
        style={{
          position: "absolute",
          left: g2x,
          top: g2y,
          width: 800,
          height: 800,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(140,20,30,0.16), rgba(140,20,30,0) 60%)",
          filter: "blur(40px)",
        }}
      />
      {/* subtle vignette top/bottom */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to bottom, rgba(250,250,247,0.7), transparent 18%, transparent 82%, rgba(250,250,247,0.85))",
        }}
      />
    </AbsoluteFill>
  );
};

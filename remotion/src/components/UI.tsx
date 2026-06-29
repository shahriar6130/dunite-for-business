import React from "react";
import { useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { T } from "./tokens";

const { fontFamily: sans } = loadInter("normal", { weights: ["400", "500", "600", "700"] });
const { fontFamily: mono } = loadMono("normal", { weights: ["400", "500"] });
const { fontFamily: serif } = loadFraunces("normal", { weights: ["500", "600"] });

export const BrowserWindow: React.FC<{
  url?: string;
  width: number;
  height: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ url = "business.dunite.app", width, height, children, style }) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 18,
        background: T.surface,
        border: `1px solid ${T.border}`,
        boxShadow: T.shadowSoft,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        fontFamily: sans,
        ...style,
      }}
    >
      <div
        style={{
          height: 40,
          background: T.surfaceAlt,
          borderBottom: `1px solid ${T.border}`,
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          gap: 8,
          flexShrink: 0,
        }}
      >
        <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#FF5F57" }} />
        <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#FEBC2E" }} />
        <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#28C840" }} />
        <div
          style={{
            marginLeft: 24,
            background: T.surface,
            borderRadius: 8,
            padding: "5px 14px",
            fontFamily: mono,
            fontSize: 12,
            color: T.inkSoft,
            border: `1px solid ${T.border}`,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span style={{ color: T.red }}>●</span> https://{url}
        </div>
      </div>
      <div style={{ flex: 1, overflow: "hidden", position: "relative", background: T.surface }}>
        {children}
      </div>
    </div>
  );
};

export const PhoneMockup: React.FC<{
  width: number;
  height: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ width, height, children, style }) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 46,
        background: "#15151A",
        border: "8px solid #1F1F26",
        boxShadow: T.shadowSoft,
        overflow: "hidden",
        position: "relative",
        fontFamily: sans,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 12,
          left: "50%",
          transform: "translateX(-50%)",
          width: 100,
          height: 28,
          borderRadius: 999,
          background: "#000",
          zIndex: 10,
        }}
      />
      <div style={{ width: "100%", height: "100%", overflow: "hidden", background: T.surface }}>
        {children}
      </div>
    </div>
  );
};

export const TypingText: React.FC<{
  text: string;
  startFrame: number;
  charsPerFrame?: number;
  style?: React.CSSProperties;
}> = ({ text, startFrame, charsPerFrame = 0.6, style }) => {
  const frame = useCurrentFrame();
  const elapsed = Math.max(0, frame - startFrame);
  const chars = Math.min(text.length, Math.floor(elapsed * charsPerFrame));
  const showCursor = Math.floor(frame / 12) % 2 === 0;
  return (
    <span style={style}>
      {text.slice(0, chars)}
      {chars < text.length && (
        <span style={{ opacity: showCursor ? 1 : 0, color: T.red }}>|</span>
      )}
    </span>
  );
};

export const Pill: React.FC<{
  children: React.ReactNode;
  color?: string;
  bg?: string;
  style?: React.CSSProperties;
}> = ({ children, color = T.inkSoft, bg = "rgba(20,20,28,0.05)", style }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: "4px 10px",
      borderRadius: 999,
      background: bg,
      color,
      fontSize: 11,
      fontWeight: 500,
      fontFamily: sans,
      ...style,
    }}
  >
    {children}
  </span>
);

export { sans as uiSans, mono as uiMono, serif as uiSerif };

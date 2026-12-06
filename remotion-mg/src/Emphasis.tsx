import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "./fonts";
import { ScaleCanvas } from "./ScaleCanvas";

export interface EmphasisProps {
  text: string;
  // Own duration (frames) — see LowerThird.
  dur?: number;
}

// Format a counted value the Indonesian way.
// Years (4 digits, no dot in source token) stay plain: 1667, 1955.
// Values written with a dot or >= 10000 get dot thousand separators: 2.000, 17.000.
const formatCount = (value: number, token: string): string => {
  const rounded = Math.round(value);
  if (token.includes(".") || rounded >= 10000) {
    return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  return String(rounded);
};

// If the text starts with a single numeric token, count it up; otherwise static.
const renderText = (text: string, frame: number): string => {
  const match = text.match(/^(\d[\d.]*\+?)(\s[\s\S]*)$/);
  if (!match) {
    return text;
  }
  const token = match[1];
  const rest = match[2];
  const hasPlus = token.endsWith("+");
  const numericPart = token.replace("+", "");
  const target = parseInt(numericPart.replace(/\./g, ""), 10);
  if (isNaN(target) || target <= 0) {
    return text;
  }
  const progress = interpolate(frame, [6, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const current = formatCount(target * progress, numericPart);
  return `${current}${hasPlus ? "+" : ""}${rest}`;
};

// Duration: 120 frames (4s @30fps). Scale-pop in, hold, fade out.
export const Emphasis: React.FC<EmphasisProps> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = dur ?? 120;

  const pop = spring({
    fps,
    frame,
    config: { damping: 95, stiffness: 210, mass: 0.9 },
    durationInFrames: 26,
  });
  const scale = interpolate(pop, [0, 1], [0.55, 1]);
  const fadeIn = interpolate(frame, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 14, durationInFrames - 1],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <ScaleCanvas>
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 215,
      }}
    >
      <div
        style={{
          opacity,
          transform: `scale(${scale})`,
          backgroundColor: "rgba(5,5,8,0.5)",
          borderRadius: 22,
          padding: "30px 52px 34px",
          maxWidth: 1560,
          boxShadow: "0 10px 34px rgba(0,0,0,0.4)",
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 96,
            lineHeight: 1.12,
            textAlign: "center",
            color: "#FFD400",
            WebkitTextStroke: "3px #000000",
            textShadow:
              "0 4px 0 rgba(0,0,0,0.9), 0 8px 26px rgba(0,0,0,0.85), 4px 0 0 rgba(0,0,0,0.55), -4px 0 0 rgba(0,0,0,0.55)",
            letterSpacing: 0.5,
          }}
        >
          {renderText(text, frame)}
        </div>
      </div>
    </AbsoluteFill>
    </ScaleCanvas>
  );
};

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "./fonts";
import { ScaleCanvas } from "./ScaleCanvas";

export interface LowerThirdProps {
  title: string;
  kicker: string;
  // Own duration (frames). Needed when used inside a Sequence of a longer
  // composition, where useVideoConfig() reports the whole composition length.
  dur?: number;
}

// Duration: 105 frames (3.5s @30fps). Slide+fade in, hold, slide+fade out.
export const LowerThird: React.FC<LowerThirdProps> = ({ title, kicker, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = dur ?? 105;

  const inSpring = spring({
    fps,
    frame,
    config: { damping: 200, stiffness: 120 },
    durationInFrames: 18,
  });
  const outProgress = interpolate(
    frame,
    [durationInFrames - 14, durationInFrames - 1],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const translateX = interpolate(inSpring, [0, 1], [-70, 0]) + outProgress * -70;
  const opacity = Math.min(inSpring, 1 - outProgress);
  const barScaleY = interpolate(inSpring, [0, 1], [0, 1]);

  return (
    <ScaleCanvas>
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 90,
          bottom: 110,
          opacity,
          transform: `translateX(${translateX}px)`,
          display: "flex",
          alignItems: "stretch",
          maxWidth: 1400,
        }}
      >
        {/* Yellow accent bar */}
        <div
          style={{
            width: 14,
            backgroundColor: "#FFD400",
            transform: `scaleY(${barScaleY})`,
            transformOrigin: "bottom",
            borderRadius: 4,
            boxShadow: "0 4px 18px rgba(0,0,0,0.45)",
          }}
        />
        {/* Dark band */}
        <div
          style={{
            backgroundColor: "rgba(8,8,12,0.78)",
            padding: "20px 34px 22px 28px",
            borderRadius: "0 14px 14px 0",
            boxShadow: "0 6px 24px rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 27,
              letterSpacing: 5,
              color: "#FFD400",
              textTransform: "uppercase",
              marginBottom: 6,
              textShadow: "0 2px 6px rgba(0,0,0,0.8)",
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 56,
              lineHeight: 1.08,
              color: "#FFFFFF",
              textShadow: "0 3px 10px rgba(0,0,0,0.85)",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </div>
        </div>
      </div>
    </AbsoluteFill>
    </ScaleCanvas>
  );
};

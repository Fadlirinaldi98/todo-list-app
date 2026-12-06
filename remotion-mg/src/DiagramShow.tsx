import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "./fonts";
import { ScaleCanvas } from "./ScaleCanvas";

export interface DiagramShowProps {
  image: string; // path under public/, e.g. "diagrams/diag_tukar.png"
  title: string;
  // Own duration (frames) — see LowerThird.
  dur?: number;
}

// Duration: 180 frames (6s @30fps). Dark full-frame presentation,
// slow zoom + pan (Ken Burns via transforms), title label on top, fade in/out.
export const DiagramShow: React.FC<DiagramShowProps> = ({ image, title, dur }) => {
  const frame = useCurrentFrame();
  const durationInFrames = dur ?? 180;

  const fadeIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 16, durationInFrames - 1],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const opacity = Math.min(fadeIn, fadeOut);

  // Slow zoom 1.0 -> 1.09 with a gentle pan across the whole clip.
  const zoom = interpolate(frame, [0, durationInFrames - 1], [1.0, 1.09], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, durationInFrames - 1], [-14, 14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panY = interpolate(frame, [0, durationInFrames - 1], [-8, 8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const titleIn = interpolate(frame, [8, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <ScaleCanvas>
    <AbsoluteFill style={{ opacity }}>
      {/* Dark background (near-opaque: a deliberate full-screen diagram moment) */}
      <AbsoluteFill style={{ backgroundColor: "rgba(7,8,14,0.94)" }} />
      {/* Diagram image, Ken Burns */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "150px 90px 70px",
        }}
      >
        <Img
          src={staticFile(image)}
          style={{
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
            transform: `scale(${zoom}) translate(${panX}px, ${panY}px)`,
            borderRadius: 12,
            boxShadow: "0 18px 60px rgba(0,0,0,0.65)",
          }}
        />
      </AbsoluteFill>
      {/* Title label on top */}
      <div
        style={{
          position: "absolute",
          top: 52,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: titleIn,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(8,8,12,0.82)",
            borderBottom: "6px solid #FFD400",
            borderRadius: 12,
            padding: "16px 40px 18px",
          }}
        >
          <span
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 46,
              color: "#FFFFFF",
              textShadow: "0 3px 8px rgba(0,0,0,0.85)",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </span>
        </div>
      </div>
    </AbsoluteFill>
    </ScaleCanvas>
  );
};

import React from "react";
import { AbsoluteFill } from "remotion";

// Design canvas is 1920x1080; the composition renders at 2560x1440 (2K).
// Everything inside is scaled by exactly 4/3 so the layout is identical,
// just higher resolution (user rule 2026-12-06: GitHub exports always 2K).
export const ScaleCanvas: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transform: "scale(1.3333333)",
          transformOrigin: "top left",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

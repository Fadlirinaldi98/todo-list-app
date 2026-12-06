import React from "react";
import { Composition } from "remotion";
import { LowerThird } from "./LowerThird";
import { Emphasis } from "./Emphasis";
import { DiagramShow } from "./DiagramShow";
import { FinalVideo } from "./FinalVideo";
import { ShortVideo } from "./ShortVideo";
import { Short2MenitVideo, TOTAL2_FRAMES } from "./Short2Menit";
import { VideoPanjang, LONG_TOTAL_FRAMES } from "./VideoPanjang";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LowerThird"
        component={LowerThird}
        durationInFrames={105}
        fps={30}
        width={2560}
        height={1440}
        defaultProps={{ title: "Pulau Run Ditukar Manhattan", kicker: "Kisah Sejarah" }}
      />
      <Composition
        id="Emphasis"
        component={Emphasis}
        durationInFrames={120}
        fps={30}
        width={2560}
        height={1440}
        defaultProps={{ text: "1667 — MANHATTAN DITUKAR PULAU RUN" }}
      />
      <Composition
        id="DiagramShow"
        component={DiagramShow}
        durationInFrames={180}
        fps={30}
        width={2560}
        height={1440}
        defaultProps={{ image: "diagrams/diag_tukar.png", title: "Perjanjian Breda 1667" }}
      />
      <Composition
        id="FinalVideo"
        component={FinalVideo}
        durationInFrames={26422}
        fps={30}
        width={2560}
        height={1440}
        defaultProps={{ durationInFrames: 26422 }}
        calculateMetadata={({ props }) => ({
          durationInFrames: props.durationInFrames || 26422,
        })}
      />
      {/* ShortSeg01 = the id the GitHub workflow's short job renders
          (render-short.mjs). Since 2026-12-06 it carries the production
          2-minute Short (seg-01..04); the 28.8s test is ShortSeg01Mini. */}
      <Composition
        id="ShortSeg01"
        component={Short2MenitVideo}
        durationInFrames={TOTAL2_FRAMES}
        fps={30}
        width={1440}
        height={2560}
      />
      <Composition
        id="Short2Menit"
        component={Short2MenitVideo}
        durationInFrames={TOTAL2_FRAMES}
        fps={30}
        width={1440}
        height={2560}
      />
      <Composition
        id="ShortSeg01Mini"
        component={ShortVideo}
        durationInFrames={865}
        fps={30}
        width={1440}
        height={2560}
      />
      {/* Full-length Remotion-first rebuild of Kisah Sejarah run3
          (1920x1080 per the 2026-12-06 export rule for long videos).
          No workflow job renders this yet — see render-long.mjs. */}
      <Composition
        id="VideoPanjang"
        component={VideoPanjang}
        durationInFrames={LONG_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};

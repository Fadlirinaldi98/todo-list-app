import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import { LowerThird } from "./LowerThird";
import { Emphasis } from "./Emphasis";
import { DiagramShow } from "./DiagramShow";
import data from "../overlays.json";

export interface FinalVideoProps {
  // Set by render-final.mjs from the real base-video duration (ffprobe).
  durationInFrames: number;
}

const FPS = 30;
const segStart = data.segmentStart as Record<string, number>;
const ltTitles = data.lowerThirdTitles as Record<string, string>;
const emphasis = data.emphasis as Record<string, string>;

interface OverlayItem {
  key: string;
  from: number;
  durationInFrames: number;
  node: React.ReactNode;
}

const buildOverlays = (): OverlayItem[] => {
  const items: OverlayItem[] = [];
  for (let seg = 1; seg <= 28; seg++) {
    items.push({
      key: `lt-${seg}`,
      from: Math.round((segStart[String(seg)] + 0.3) * FPS),
      durationInFrames: 105,
      node: (
        <LowerThird
          title={ltTitles[String(seg)]}
          kicker={seg === 28 ? "Penutup" : "Kisah Sejarah"}
          dur={105}
        />
      ),
    });
  }
  for (const [segStr, text] of Object.entries(emphasis)) {
    const seg = Number(segStr);
    // seg01 emphasis at +5s; seg27 emphasis after its diagram (+13s); others +6s.
    const offset = seg === 1 ? 5 : seg === 27 ? 13 : 6;
    items.push({
      key: `em-${seg}`,
      from: Math.round((segStart[segStr] + offset) * FPS),
      durationInFrames: 120,
      node: <Emphasis text={text} dur={120} />,
    });
  }
  for (const d of data.diagrams) {
    items.push({
      key: `dg-${d.seg}`,
      from: Math.round((segStart[String(d.seg)] + d.startOffset) * FPS),
      durationInFrames: 180,
      node: <DiagramShow image={d.image} title={d.title} dur={180} />,
    });
  }
  return items;
};

const OVERLAYS = buildOverlays();

// Finishing composition: CapCut raw video (1080p) as the base layer,
// all Remotion motion graphics composited natively on top at 2560x1440.
// Base file must be placed at public/base/base-video.mp4 before rendering
// (the GitHub finishing job downloads it there). Base audio is kept.
export const FinalVideo: React.FC<FinalVideoProps> = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <OffthreadVideo
        src={staticFile("base/base-video.mp4")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      {OVERLAYS.map((o) => (
        <Sequence
          key={o.key}
          from={o.from}
          durationInFrames={o.durationInFrames}
          layout="none"
        >
          {o.node}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

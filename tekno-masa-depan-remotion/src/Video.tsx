import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { FONT } from "./fonts";
import { CFG } from "./config";
import { BigOverlay, CircuitField, Headline, ImageCard, SceneVisual } from "./Scene";
import data from "./data.json";

export const FPS = 30;

export const Watermark: React.FC<{ layout: "long" | "short" }> = ({ layout }) => (
  <div
    style={{
      position: "absolute",
      top: layout === "long" ? 40 : 54,
      right: layout === "long" ? 54 : 56,
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: layout === "long" ? 29 : 34,
      color: "#FFFFFF",
      opacity: 0.5,
      letterSpacing: 1,
      textShadow: "0 2px 8px rgba(0,0,0,.6)",
    }}
  >
    ⚡ Tekno Masa Depan
  </div>
);

export const Bg: React.FC<{ accent: string }> = ({ accent }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(1200px 700px at 78% 18%, ${accent}26, transparent 60%), radial-gradient(1000px 800px at 12% 88%, #0EA5E922, transparent 60%), linear-gradient(160deg, #050914 0%, #0A1633 55%, #050914 100%)`,
    }}
  />
);

export const SegmentScene: React.FC<{
  seg: number;
  dur: number;
  layout: "long" | "short";
}> = ({ seg, dur, layout }) => {
  const cfg = CFG[seg];
  return (
    <AbsoluteFill>
      <Bg accent={cfg.accent} />
      <CircuitField seed={seg * 77 + 5} accent={cfg.accent} opacity={0.5} />
      <SceneVisual cfg={cfg} seg={seg} dur={dur} layout={layout} />
      <BigOverlay cfg={cfg} layout={layout} />
      <ImageCard cfg={cfg} seg={seg} dur={dur} layout={layout} />
      <Headline cfg={cfg} seg={seg} layout={layout} />
    </AbsoluteFill>
  );
};

export const SubtitleLine: React.FC<{ text: string; layout: "long" | "short" }> = ({ text, layout }) => {
  const long = layout === "long";
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          ...(long ? { bottom: 54 } : { top: Math.round(2560 * 0.8) }),
          display: "flex",
          justifyContent: "center",
          padding: "0 60px",
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: long ? 600 : 700,
            fontSize: long ? 53 : 45,
            lineHeight: 1.28,
            color: "#FFFFFF",
            textAlign: "center",
            whiteSpace: "pre-line",
            maxWidth: long ? 1560 : 1280,
            textShadow:
              "3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000, 0 0 22px rgba(0,0,0,.85), 0 8px 26px rgba(0,0,0,.7)",
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const backsoundVolume = (total: number) => (f: number) => {
  const fadeIn = Math.min(1, f / 45);
  const fadeOut = Math.min(1, Math.max(0, (total - f) / 90));
  return 0.12 * fadeIn * fadeOut;
};

export const LongVideo: React.FC = () => {
  const total = data.totalLong;
  return (
    <AbsoluteFill style={{ backgroundColor: "#050914" }}>
      <Audio src={staticFile("audio/backsound.mp3")} loop volume={backsoundVolume(total)} />
      {data.segments.map((s) => (
        <Sequence key={s.i} from={s.start} durationInFrames={s.dur}>
          <SegmentScene seg={s.i} dur={s.dur} layout="long" />
        </Sequence>
      ))}
      {data.segments.map((s) => (
        <Sequence key={`a${s.i}`} from={s.start} durationInFrames={s.dur}>
          <Audio src={staticFile(s.audio)} />
        </Sequence>
      ))}
      {data.subsLong.map((c, i) => (
        <Sequence key={i} from={c.from} durationInFrames={Math.max(1, c.to - c.from)}>
          <SubtitleLine text={c.text} layout="long" />
        </Sequence>
      ))}
      <Watermark layout="long" />
    </AbsoluteFill>
  );
};

export const ShortVideo: React.FC = () => {
  const total = data.totalShort;
  return (
    <AbsoluteFill style={{ backgroundColor: "#050914" }}>
      <Audio src={staticFile("audio/backsound.mp3")} loop volume={backsoundVolume(total)} />
      {data.shortIdx.map((segNum, pos) => (
        <Sequence key={segNum} from={data.shortStarts[pos]} durationInFrames={data.shortDurs[pos]}>
          <SegmentScene seg={segNum} dur={data.shortDurs[pos]} layout="short" />
        </Sequence>
      ))}
      {data.shortIdx.map((segNum, pos) => (
        <Sequence key={`a${segNum}`} from={data.shortStarts[pos]} durationInFrames={data.shortDurs[pos]}>
          <Audio src={staticFile(`audio/seg-${String(segNum).padStart(2, "0")}.mp3`)} />
        </Sequence>
      ))}
      {data.subsShort.map((c, i) => (
        <Sequence key={i} from={c.from} durationInFrames={Math.max(1, c.to - c.from)}>
          <SubtitleLine text={c.text} layout="short" />
        </Sequence>
      ))}
      <Watermark layout="short" />
    </AbsoluteFill>
  );
};

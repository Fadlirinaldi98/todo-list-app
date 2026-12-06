import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  Series,
  staticFile,
  useVideoConfig,
} from "remotion";
import { Scene, SubtitleLine, SubtitleLineShort, Watermark } from "./Scene";
import { SEGS } from "./config";
import { ensureFonts } from "./fonts";
import data from "./data.json";

ensureFonts();

type Sub = { start: number; end: number; text: string };
type SegData = {
  id: number;
  start: number;
  duration: number;
  audio: string;
  subs: Sub[];
};

const cfgOf = (id: number) => SEGS.find((s) => s.id === id) ?? SEGS[0];

const Backsound: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const { fps } = useVideoConfig();
  const chunk = 960 * fps; // backsound.mp3 = 960 detik
  const n = Math.ceil(totalFrames / chunk);
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <Sequence key={i} from={i * chunk} durationInFrames={Math.min(chunk, totalFrames - i * chunk)}>
          <Audio src={staticFile("audio/backsound.mp3")} volume={0.12} />
        </Sequence>
      ))}
    </>
  );
};

const buildVideo = (segs: SegData[], vertical: boolean) => {
  const VideoComp: React.FC = () => {
    const total = segs.length ? segs[segs.length - 1].start + segs[segs.length - 1].duration : 1;
    return (
      <AbsoluteFill style={{ backgroundColor: "#081120" }}>
        <Backsound totalFrames={total} />
        <Series>
          {segs.map((sd) => (
            <Series.Sequence key={sd.id} durationInFrames={sd.duration}>
              <Scene cfg={cfgOf(sd.id)} durationInFrames={sd.duration} vertical={vertical} />
              <Audio src={staticFile(sd.audio)} volume={1} />
              {sd.subs.map((sub, i) => (
                <Sequence key={i} from={sub.start} durationInFrames={Math.max(1, sub.end - sub.start)}>
                  {vertical ? <SubtitleLineShort text={sub.text} /> : <SubtitleLine text={sub.text} />}
                </Sequence>
              ))}
            </Series.Sequence>
          ))}
        </Series>
        <Watermark />
      </AbsoluteFill>
    );
  };
  return VideoComp;
};

export const LongVideo = buildVideo(data.segments as SegData[], false);
export const ShortVideo = buildVideo(data.shortSegments as SegData[], true);

import React from "react";
import { Composition } from "remotion";
import { LongVideo, ShortVideo } from "./Video";
import data from "./data.json";

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="BumiGeografiLong"
        component={LongVideo}
        durationInFrames={data.totalFrames}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BumiGeografiShort"
        component={ShortVideo}
        durationInFrames={data.shortTotalFrames}
        fps={30}
        width={1440}
        height={2560}
      />
    </>
  );
};

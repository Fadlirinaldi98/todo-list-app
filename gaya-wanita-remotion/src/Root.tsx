import React from "react";
import { Composition } from "remotion";
import { ShortVideo } from "./Video";
import data from "./data.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GayaWanitaShort"
        component={ShortVideo}
        durationInFrames={data.totalFrames}
        fps={30}
        width={1440}
        height={2560}
      />
    </>
  );
};

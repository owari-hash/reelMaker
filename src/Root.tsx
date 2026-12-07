import React from "react";
import { Composition } from "remotion";
import { EplugReel } from "./EplugReel";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="EplugReel"
      component={EplugReel}
      durationInFrames={540}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

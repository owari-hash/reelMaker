import React from "react";
import { Composition } from "remotion";
import { EplugReel } from "./EplugReel";
import { PartnershipReel } from "./PartnershipReel";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EplugReel"
        component={EplugReel}
        durationInFrames={540}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PartnershipReel"
        component={PartnershipReel}
        durationInFrames={750}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};

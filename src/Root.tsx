import React from "react";
import { Composition, Folder, type CalculateMetadataFunction } from "remotion";
import { Reel } from "./engine/Reel";
import { resolveReel } from "./engine/resolve";
import type { ReelProps, ReelSpec } from "./engine/types";
import { EplugReel } from "./legacy/EplugReel";
import { PartnershipReel } from "./legacy/PartnershipReel";

/** Every reels/**.json becomes a composition named after its path. */
const specContext = require.context("../reels", true, /\.json$/);
const SPECS: { id: string; spec: ReelSpec }[] = specContext
  .keys()
  .sort()
  .map((key) => ({
    // reels/foo.json -> "foo"; reels/<production>/<design>.json -> "<production>-<design>"
    id: key.replace(/^\.\//, "").replace(/\.json$/, "").replace(/[^a-zA-Z0-9-]/g, "-"),
    spec: specContext(key) as ReelSpec,
  }));

const calculateMetadata: CalculateMetadataFunction<ReelProps> = async ({ props }) => {
  const resolved = await resolveReel(props.spec);
  return {
    durationInFrames: resolved.totalFrames,
    fps: resolved.fps,
    width: props.spec.width ?? 1080,
    height: props.spec.height ?? 1920,
    props: { ...props, resolved },
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Reels">
        {SPECS.map(({ id, spec }) => (
          <Composition
            key={id}
            id={id}
            component={Reel}
            durationInFrames={300}
            fps={30}
            width={1080}
            height={1920}
            defaultProps={{ spec }}
            calculateMetadata={calculateMetadata}
          />
        ))}
      </Folder>
      {/* Generic entry point: render any spec with --props='{"spec": {...}}' */}
      <Composition
        id="Reel"
        component={Reel}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ spec: SPECS[0]?.spec ?? { scenes: [] } }}
        calculateMetadata={calculateMetadata}
      />
      <Folder name="Legacy">
        <Composition id="EplugReel" component={EplugReel} durationInFrames={540} fps={30} width={1080} height={1920} />
        <Composition id="PartnershipReel" component={PartnershipReel} durationInFrames={750} fps={30} width={1080} height={1920} />
      </Folder>
    </>
  );
};

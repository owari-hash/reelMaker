import React, { useEffect, useMemo, useState } from "react";
import { cancelRender, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Lottie, type LottieAnimationData } from "@remotion/lottie";
import { useTheme } from "../context";
import { repaletteLottie } from "../lottieColor";
import { alpha } from "../themes";
import type { LottieSceneSpec } from "../types";
import { SceneLayout } from "./SceneLayout";

/** Loads a Lottie JSON from public/ once, holding the render until it's ready. */
const useLottieData = (src: string) => {
  const [data, setData] = useState<LottieAnimationData | null>(null);
  const [handle] = useState(() => delayRender(`Loading Lottie ${src}`));
  useEffect(() => {
    fetch(staticFile(src))
      .then((r) => r.json())
      .then((json) => {
        setData(json);
        continueRender(handle);
      })
      .catch((err) => cancelRender(err));
  }, [handle, src]);
  return data;
};

/** A LottieFiles animation as the scene's visual, framed by the theme's layout. */
export const LottieScene: React.FC<{ scene: LottieSceneSpec }> = ({ scene }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const raw = useLottieData(scene.src);
  // Re-palette to this design's colours unless the scene opts out (recolor: false).
  const data = useMemo(
    () => (raw && scene.recolor !== false ? repaletteLottie(raw, { primary: t.primary, accent: t.accent }) : raw),
    [raw, scene.recolor, t.primary, t.accent]
  );
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const scale = scene.scale ?? 1;

  const visual = (
    <>
      {/* soft glow pad so the animation sits on the theme instead of floating */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 760,
          height: 760,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${alpha(t.primary, t.dark ? 0.3 : 0.14)} 0%, transparent 68%)`,
          opacity: enter,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${interpolate(enter, [0, 1], [0.7, 1]) * scale})`,
          opacity: interpolate(enter, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        {data && (
          <Lottie
            animationData={data}
            loop={scene.loop ?? true}
            playbackRate={scene.speed ?? 1}
            style={{ width: "100%", height: "100%" }}
          />
        )}
      </div>
    </>
  );
  return <SceneLayout title={scene.title} kicker={scene.kicker} visual={visual} />;
};

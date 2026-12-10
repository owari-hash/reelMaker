import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, type TransitionTiming } from "@remotion/transitions";
import { MediaBackdrop, Grain, ThemeBackground } from "./backgrounds";
import { ReelProvider, SceneInfoProvider, useTheme } from "./context";
import { loadReelFonts } from "./fonts";
import { BrandBar, Captions, Progress } from "./overlays";
import { buildCaptionCues, layoutReel, voiceWindows } from "./resolve";
import { Compare, Features, Stat, Steps } from "./scenes/DataScenes";
import { Code, Media, Phone } from "./scenes/MediaScenes";
import { Charge, Connect, Drive, IconHero, MapScene_, Pillars, Status } from "./scenes/IllustratedScenes";
import { LottieScene } from "./scenes/LottieScene";
import { Cta, Hook, Quote, Statement } from "./scenes/TextScenes";
import { resolveTheme } from "./themes";
import { buildTransition, pickTransition } from "./transitions";
import type { ReelProps, Scene } from "./types";

loadReelFonts();

const SceneBody: React.FC<{ scene: Scene }> = ({ scene }) => {
  switch (scene.type) {
    case "hook":
      return <Hook scene={scene} />;
    case "statement":
      return <Statement scene={scene} />;
    case "stat":
      return <Stat scene={scene} />;
    case "steps":
      return <Steps scene={scene} />;
    case "features":
      return <Features scene={scene} />;
    case "phone":
      return <Phone scene={scene} />;
    case "media":
      return <Media scene={scene} />;
    case "code":
      return <Code scene={scene} />;
    case "compare":
      return <Compare scene={scene} />;
    case "quote":
      return <Quote scene={scene} />;
    case "cta":
      return <Cta scene={scene} />;
    case "connect":
      return <Connect scene={scene} />;
    case "icon":
      return <IconHero scene={scene} />;
    case "map":
      return <MapScene_ scene={scene} />;
    case "charge":
      return <Charge scene={scene} />;
    case "status":
      return <Status scene={scene} />;
    case "pillars":
      return <Pillars scene={scene} />;
    case "lottie":
      return <LottieScene scene={scene} />;
    case "drive":
      return <Drive scene={scene} />;
    default:
      return null;
  }
};

/** One scene with its own copy of the background, so transitions move whole panels. */
const SceneShell: React.FC<{ scene: Scene; index: number; total: number; startFrame: number }> = ({ scene, index, total, startFrame }) => {
  const frame = useCurrentFrame();
  return (
    <SceneInfoProvider index={index} total={total}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <ThemeBackground absFrame={startFrame + frame} index={index} />
        {scene.backdrop && scene.type !== "media" && <MediaBackdrop src={scene.backdrop} dim={0.7} blur={4} />}
        <SceneBody scene={scene} />
      </AbsoluteFill>
    </SceneInfoProvider>
  );
};

const GrainLayer: React.FC = () => <Grain amount={useTheme().grain} />;

export const Reel: React.FC<ReelProps> = ({ spec, resolved }) => {
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const theme = useMemo(() => resolveTheme(spec.theme, spec.themeOverrides), [spec.theme, spec.themeOverrides]);
  // calculateMetadata normally fills `resolved` with real audio lengths.
  const r = resolved ?? layoutReel(spec, spec.scenes.map(() => 0), 0);
  const cues = useMemo(() => buildCaptionCues(r), [r]);
  const windows = useMemo(() => voiceWindows(r), [r]);
  const captionStyle = spec.captionStyle ?? "pop";

  const music = spec.music;
  const musicVolume = (f: number) => {
    const base = music?.volume ?? 0.25;
    const duck = music?.duck ?? 0.35;
    let level = 1;
    for (const [s, e] of windows) {
      const v = interpolate(f, [s - 6, s, e, e + 10], [1, duck, duck, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      level = Math.min(level, v);
    }
    const fadeOut = interpolate(f, [durationInFrames - 25, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const fadeIn = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" });
    return base * level * fadeOut * fadeIn;
  };

  return (
    <ReelProvider value={{ theme, spec, hasCaptions: captionStyle !== "none" && cues.length > 0 }}>
      <AbsoluteFill style={{ background: theme.bg }}>
        <TransitionSeries>
          {spec.scenes.map((scene, i) => {
            const tName = i === 0 ? "none" : pickTransition(scene.transition, theme, i);
            const tr = i > 0 && r.transitionFrames[i] > 0 ? buildTransition(tName, theme, width, height) : null;
            return (
              <React.Fragment key={i}>
                {tr && <TransitionSeries.Transition presentation={tr.presentation} timing={withFrames(tr.timing, r.transitionFrames[i])} />}
                <TransitionSeries.Sequence durationInFrames={r.sceneFrames[i]}>
                  <SceneShell scene={scene} index={i} total={spec.scenes.length} startFrame={r.sceneStarts[i]} />
                </TransitionSeries.Sequence>
              </React.Fragment>
            );
          })}
        </TransitionSeries>

        {(spec.progress ?? true) && <Progress starts={r.sceneStarts} frames={r.sceneFrames} />}
        {spec.brandBar && <BrandBar />}
        {captionStyle !== "none" && <Captions cues={cues} style={captionStyle} />}
        <GrainLayer />

        {music && <Audio src={staticFile(music.src)} volume={musicVolume} loop />}
        {spec.voiceover && (
          <Sequence from={Math.round((spec.voiceover.delay ?? 0) * fps)}>
            <Audio src={staticFile(spec.voiceover.src)} volume={spec.voiceover.volume ?? 1} />
          </Sequence>
        )}
        {spec.scenes.map((scene, i) =>
          scene.voiceover ? (
            <Sequence key={`vo${i}`} from={r.sceneStarts[i] + Math.round((scene.voiceoverDelay ?? 0.15) * fps)}>
              <Audio src={staticFile(scene.voiceover)} />
            </Sequence>
          ) : null
        )}
      </AbsoluteFill>
    </ReelProvider>
  );
};

/** Clamp a timing to the frames the layout reserved for it. */
const withFrames = (timing: TransitionTiming, frames: number): TransitionTiming => {
  const own = timing.getDurationInFrames({ fps: 30 });
  if (own === frames) return timing;
  return {
    getDurationInFrames: () => frames,
    getProgress: ({ frame, fps }: { frame: number; fps: number }) => timing.getProgress({ frame: (frame * own) / frames, fps }),
  };
};

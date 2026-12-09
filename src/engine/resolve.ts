import { staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { resolveTheme } from "./themes";
import { pickTransition, transitionFrames } from "./transitions";
import type { CaptionCue, ReelSpec, ResolvedReel } from "./types";

const DEFAULT_SCENE_SEC = 3.5;
/** Breathing room after a voiceover line before the cut starts. */
const VO_TAIL_SEC = 0.45;

const audioSeconds = async (src: string | undefined): Promise<number> => {
  if (!src) return 0;
  try {
    return await getAudioDurationInSeconds(staticFile(src));
  } catch (err) {
    console.warn(`Could not read audio duration for ${src}`, err);
    return 0;
  }
};

/** Works out every scene's length and start frame. Pure given the audio lengths. */
export const layoutReel = (
  spec: ReelSpec,
  voSeconds: number[],
  globalVoSeconds: number
): ResolvedReel => {
  const fps = spec.fps ?? 30;
  const theme = resolveTheme(spec.theme, spec.themeOverrides);
  const n = spec.scenes.length;

  const transitionNames = spec.scenes.map((s, i) => (i === 0 ? "none" : pickTransition(s.transition, theme, i)));
  const tFrames = transitionNames.map((name) => transitionFrames(name));

  const sceneFrames = spec.scenes.map((s, i) => {
    if (s.duration) return Math.max(1, Math.round(s.duration * fps));
    const vo = voSeconds[i];
    if (vo > 0) {
      // The next transition eats into the end of this scene, so pay it back.
      const nextT = i + 1 < n ? tFrames[i + 1] : Math.round(0.6 * fps);
      return Math.round(((s.voiceoverDelay ?? 0.15) + vo + VO_TAIL_SEC) * fps) + nextT;
    }
    return Math.round(DEFAULT_SCENE_SEC * fps);
  });

  // A transition can't be longer than either neighbour.
  for (let i = 1; i < n; i++) {
    tFrames[i] = Math.min(tFrames[i], Math.floor(Math.min(sceneFrames[i - 1], sceneFrames[i]) / 2));
  }

  // Pinned starts: the transition into scene i is centred on its start time,
  // and scene i-1 is resized to end where that transition ends.
  const sceneStarts: number[] = [];
  let cursor = 0;
  for (let i = 0; i < n; i++) {
    const pin = spec.scenes[i].start;
    if (i > 0 && pin !== undefined) {
      const target = Math.round(pin * fps) - Math.round(tFrames[i] / 2);
      const prevStart = sceneStarts[i - 1];
      sceneFrames[i - 1] = Math.max(tFrames[i] + 1, target - prevStart + tFrames[i]);
      cursor = prevStart + sceneFrames[i - 1];
    }
    cursor -= tFrames[i];
    sceneStarts.push(cursor);
    cursor += sceneFrames[i];
  }
  let totalFrames = Math.max(1, cursor);
  if (spec.voiceover && globalVoSeconds > 0) {
    const voEnd = Math.round(((spec.voiceover.delay ?? 0) + globalVoSeconds + 1.2) * fps);
    if (voEnd > totalFrames && n > 0) {
      // Hold the last scene until the voiceover has finished.
      sceneFrames[n - 1] += voEnd - totalFrames;
      totalFrames = voEnd;
    }
  }

  return {
    spec,
    fps,
    sceneFrames,
    transitionFrames: tFrames,
    sceneStarts,
    voSeconds,
    globalVoSeconds,
    totalFrames,
  };
};

export const resolveReel = async (spec: ReelSpec): Promise<ResolvedReel> => {
  const [voSeconds, globalVoSeconds] = await Promise.all([
    Promise.all(spec.scenes.map((s) => audioSeconds(s.voiceover))),
    audioSeconds(spec.voiceover?.src),
  ]);
  return layoutReel(spec, voSeconds, globalVoSeconds);
};

/** Caption cues: explicit spec.captions plus each scene's `caption`, timed to its voiceover. */
export const buildCaptionCues = (r: ResolvedReel): CaptionCue[] => {
  const cues: CaptionCue[] = [...(r.spec.captions ?? [])];
  r.spec.scenes.forEach((s, i) => {
    if (!s.caption) return;
    const start = r.sceneStarts[i] / r.fps + (s.voiceover ? s.voiceoverDelay ?? 0.15 : 0.2);
    const len = r.voSeconds[i] > 0 ? r.voSeconds[i] : r.sceneFrames[i] / r.fps - 0.6;
    cues.push({ start, end: start + len, text: s.caption });
  });
  return cues.sort((a, b) => a.start - b.start);
};

/** [startFrame, endFrame] windows where a voiceover is playing — used to duck music. */
export const voiceWindows = (r: ResolvedReel): [number, number][] => {
  const w: [number, number][] = [];
  r.spec.scenes.forEach((s, i) => {
    if (!s.voiceover || r.voSeconds[i] <= 0) return;
    const start = r.sceneStarts[i] + Math.round((s.voiceoverDelay ?? 0.15) * r.fps);
    w.push([start, start + Math.round(r.voSeconds[i] * r.fps)]);
  });
  if (r.spec.voiceover && r.globalVoSeconds > 0) {
    const start = Math.round((r.spec.voiceover.delay ?? 0) * r.fps);
    w.push([start, start + Math.round(r.globalVoSeconds * r.fps)]);
  }
  return w;
};

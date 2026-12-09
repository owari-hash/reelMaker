import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import {
  linearTiming,
  springTiming,
  type TransitionPresentation,
  type TransitionPresentationComponentProps,
  type TransitionTiming,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { iris } from "@remotion/transitions/iris";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { pushCut } from "@remotion/transitions/push-cut";
import type { Theme } from "./themes";
import type { TransitionName } from "./types";

type Empty = Record<string, never>;

/** Punch-in: old scene zooms past the camera while the new one lands from small. */
const ZoomComp: React.FC<TransitionPresentationComponentProps<Empty>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => {
  const entering = presentationDirection === "entering";
  const scale = entering ? interpolate(p, [0, 1], [0.82, 1]) : interpolate(p, [0, 1], [1, 1.6]);
  const opacity = entering ? interpolate(p, [0, 0.45], [0, 1], { extrapolateRight: "clamp" }) : interpolate(p, [0.2, 0.7], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blur = entering ? interpolate(p, [0, 0.6], [18, 0], { extrapolateRight: "clamp" }) : interpolate(p, [0, 1], [0, 24]);
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity, filter: `blur(${blur}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

const zoom = (): TransitionPresentation<Empty> => ({ component: ZoomComp, props: {} as Empty });

/** Fast horizontal whip-pan with motion blur. */
const WhipComp: React.FC<TransitionPresentationComponentProps<Empty>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => {
  const entering = presentationDirection === "entering";
  const e = Easing.inOut(Easing.cubic)(p);
  const x = entering ? interpolate(e, [0, 1], [1080, 0]) : interpolate(e, [0, 1], [0, -1080]);
  const blur = interpolate(Math.sin(p * Math.PI), [0, 1], [0, 28]);
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px) skewX(${-blur / 4}deg)`, filter: `blur(${blur}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

const whip = (): TransitionPresentation<Empty> => ({ component: WhipComp, props: {} as Empty });

/**
 * Colour burst: an accent disk carrying an icon floods the frame, then the new
 * scene opens out of its centre.
 */
const BurstComp: React.FC<TransitionPresentationComponentProps<{ color: string; ink: string }>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps,
}) => {
  if (presentationDirection === "exiting") {
    return <AbsoluteFill style={{ transform: `scale(${interpolate(p, [0, 1], [1, 0.92])})` }}>{children}</AbsoluteFill>;
  }
  const disk = interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const reveal = interpolate(p, [0.45, 1], [0, 1], { extrapolateLeft: "clamp", easing: Easing.inOut(Easing.cubic) });
  const icon = interpolate(p, [0.1, 0.4, 0.62], [0, 1.15, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${disk * 75}% at 50% 50%)`, background: passedProps.color }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <svg width={220} height={220} viewBox="0 0 24 24" style={{ transform: `scale(${icon}) rotate(${(1 - icon) * -40}deg)` }}>
          <path d="M13 2 4.5 13.5h7L10.5 22l9-11.5h-7L13 2Z" fill={passedProps.ink} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${reveal * 75}% at 50% 50%)` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const burst = (color: string, ink: string): TransitionPresentation<{ color: string; ink: string }> => ({
  component: BurstComp,
  props: { color, ink },
});

export interface ResolvedTransition {
  presentation: TransitionPresentation<Record<string, unknown>>;
  timing: TransitionTiming;
}

export const transitionFrames = (name: TransitionName): number => {
  switch (name) {
    case "none":
      return 0;
    case "whip":
    case "push":
      return 12;
    case "zoom":
      return 14;
    case "clock":
    case "iris":
      return 20;
    case "burst":
      return 22;
    default:
      return 16;
  }
};

/** "auto" cycles through the theme's preferred transitions. */
export const pickTransition = (name: TransitionName | undefined, theme: Theme, sceneIndex: number): TransitionName => {
  if (name && name !== "auto") return name;
  const list = theme.transitions;
  return list[(sceneIndex - 1 + list.length) % list.length];
};

export const buildTransition = (
  name: TransitionName,
  theme: Theme,
  width: number,
  height: number
): ResolvedTransition | null => {
  const frames = transitionFrames(name);
  if (frames === 0) return null;
  const timing: TransitionTiming =
    name === "slide-up" || name === "slide-left" || name === "slide-right" || name === "flip"
      ? springTiming({ config: { damping: 200 }, durationInFrames: frames })
      : linearTiming({ durationInFrames: frames, easing: Easing.inOut(Easing.cubic) });

  const cast = (p: TransitionPresentation<any>) => p as TransitionPresentation<Record<string, unknown>>;
  switch (name) {
    case "fade":
      return { presentation: cast(fade()), timing };
    case "slide-up":
      return { presentation: cast(slide({ direction: "from-bottom" })), timing };
    case "slide-left":
      return { presentation: cast(slide({ direction: "from-right" })), timing };
    case "slide-right":
      return { presentation: cast(slide({ direction: "from-left" })), timing };
    case "wipe":
      return { presentation: cast(wipe({ direction: "from-bottom-left" })), timing };
    case "push":
      return {
        presentation: cast(pushCut({ flashColor: theme.dark ? "#ffffff" : theme.primary, flashOpacity: 0.35 })),
        timing,
      };
    case "flip":
      return { presentation: cast(flip({ direction: "from-right", perspective: 2200 })), timing };
    case "iris":
      return { presentation: cast(iris({ width, height })), timing };
    case "clock":
      return { presentation: cast(clockWipe({ width, height })), timing };
    case "whip":
      return { presentation: cast(whip()), timing };
    case "burst":
      return { presentation: cast(burst(theme.name === "bold" ? theme.accent : theme.primary, theme.onPrimary)), timing };
    case "zoom":
    default:
      return { presentation: cast(zoom()), timing };
  }
};

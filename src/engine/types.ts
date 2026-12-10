/**
 * Reel spec: a whole reel described as data. Drop a JSON file matching this
 * shape into `reels/` and it shows up as its own composition.
 *
 * Text fields support light markup:
 *   *word*   -> accent colour / highlight
 *   \n       -> forced line break
 */

export type ThemeName =
  | "electric"
  | "bold"
  | "clean"
  | "midnight"
  | "sunset"
  | "terminal";

export type TransitionName =
  | "auto"
  | "none"
  | "fade"
  | "slide-up"
  | "slide-left"
  | "slide-right"
  | "wipe"
  | "push"
  | "zoom"
  | "whip"
  | "flip"
  | "iris"
  | "clock"
  | "burst";

export type IconName =
  | "bolt"
  | "pin"
  | "plug"
  | "wallet"
  | "qr"
  | "clock"
  | "shield"
  | "api"
  | "check"
  | "arrow"
  | "phone"
  | "map"
  | "star"
  | "leaf"
  | "battery"
  | "car"
  | "code"
  | "webhook"
  | "chart"
  | "globe"
  | "user"
  | "card"
  | "spark"
  | "mail"
  | "x";

interface SceneBase {
  /** Seconds. Omit to size the scene to its voiceover (+ padding), or 3.5s. */
  duration?: number;
  /**
   * Pin this scene's start (seconds on the reel timeline), e.g. to a beat in a
   * single long voiceover. The previous scene stretches/shrinks to meet it.
   */
  start?: number;
  /** Transition INTO this scene. Ignored on the first scene. */
  transition?: TransitionName;
  /** Voiceover clip in public/, played from the start of this scene. */
  voiceover?: string;
  /** Seconds after scene start that the voiceover begins. */
  voiceoverDelay?: number;
  /** Caption text. Defaults to nothing; timed across the voiceover. */
  caption?: string;
  /** Optional background image/video from public/ behind this scene. */
  backdrop?: string;
}

export interface HookScene extends SceneBase {
  type: "hook";
  kicker?: string;
  title: string;
  subtitle?: string;
}

export interface StatementScene extends SceneBase {
  type: "statement";
  kicker?: string;
  title: string;
  body?: string;
  icon?: IconName;
}

export interface StatScene extends SceneBase {
  type: "stat";
  kicker?: string;
  value: number;
  /** Count up from this value. Default 0. */
  from?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  /** Gauge ring, horizontal bar, or just the number. */
  variant?: "ring" | "bar" | "plain";
  /** Max value for ring/bar fill. Defaults to value. */
  max?: number;
  chips?: string[];
}

export interface StepsScene extends SceneBase {
  type: "steps";
  kicker?: string;
  title: string;
  steps: { title: string; text?: string; icon?: IconName }[];
}

export interface FeaturesScene extends SceneBase {
  type: "features";
  kicker?: string;
  title: string;
  items: { title: string; text?: string; icon?: IconName }[];
}

export interface PhoneScene extends SceneBase {
  type: "phone";
  kicker?: string;
  title: string;
  image: string;
  /** Callouts popping around the device. x/y in 0..1 relative to the screen. */
  callouts?: { text: string; x: number; y: number; icon?: IconName }[];
}

export interface MediaScene extends SceneBase {
  type: "media";
  /** Image or .mp4/.webm in public/. */
  src: string;
  kicker?: string;
  title?: string;
}

export interface CodeScene extends SceneBase {
  type: "code";
  kicker?: string;
  title: string;
  /** e.g. "GET /v1/stations/nearby" */
  label?: string;
  code: string;
  badges?: { label: string; value: string }[];
}

export interface CompareScene extends SceneBase {
  type: "compare";
  kicker?: string;
  title?: string;
  before: { label: string; items: string[] };
  after: { label: string; items: string[] };
}

export interface QuoteScene extends SceneBase {
  type: "quote";
  quote: string;
  author?: string;
  role?: string;
}

export interface CtaScene extends SceneBase {
  type: "cta";
  kicker?: string;
  title: string;
  button?: string;
  url?: string;
  subtitle?: string;
  /** Contact lines shown large on the end card, e.g. phone and email. */
  contacts?: { icon?: IconName; text: string }[];
}

/** Partners (icon nodes) wiring into a hub, with energy pulses on the links. */
export interface ConnectScene extends SceneBase {
  type: "connect";
  title: string;
  kicker?: string;
  center?: IconName;
  nodes?: { icon: IconName; label?: string }[];
}

/** Big hero icon with smaller icons orbiting it. */
export interface IconScene extends SceneBase {
  type: "icon";
  title: string;
  kicker?: string;
  icon: IconName;
  orbit?: IconName[];
}

/** Stylised city map: station pins pop in, route draws to the nearest one. */
export interface MapScene extends SceneBase {
  type: "map";
  title: string;
  kicker?: string;
  /** Short chip on the nearest station, e.g. "Сул". */
  badge?: string;
}

/** An EV drives in, plugs into a charger and the battery fills. */
export interface ChargeScene extends SceneBase {
  type: "charge";
  title: string;
  kicker?: string;
  /** Battery level reached by the end of the scene. Default 100. */
  percent?: number;
}

/** Live dashboard card: rows of icon + label + value tick in one by one. */
export interface StatusScene extends SceneBase {
  type: "status";
  title: string;
  kicker?: string;
  rows: { icon?: IconName; label: string; value: string; live?: boolean }[];
}

/** Three (2–4) big tiles landing one by one, e.g. "One network / More choice / Easier". */
export interface PillarsScene extends SceneBase {
  type: "pillars";
  title: string;
  kicker?: string;
  /** `at` = seconds into the scene the tile lands (produce.mjs fills it from `cue`). */
  items: { icon: IconName; text: string; at?: number; cue?: string }[];
}

/** A charged car cruising an open road while chargers stream past. */
export interface DriveScene extends SceneBase {
  type: "drive";
  title: string;
  kicker?: string;
  /** Small chip above the car, e.g. "100%". */
  badge?: string;
}

/** A LottieFiles animation (JSON in public/) as the scene's visual. */
export interface LottieSceneSpec extends SceneBase {
  type: "lottie";
  title: string;
  kicker?: string;
  /** Path in public/, e.g. "lottie/charging.json". */
  src: string;
  loop?: boolean;
  /** Playback speed multiplier. */
  speed?: number;
  /** Extra zoom for animations with lots of padding. */
  scale?: number;
  /** Re-palette to the design's colours. Default true; false keeps the file's own colours. */
  recolor?: boolean;
}

export type Scene =
  | LottieSceneSpec
  | PillarsScene
  | DriveScene
  | StatusScene
  | ConnectScene
  | IconScene
  | MapScene
  | ChargeScene
  | HookScene
  | StatementScene
  | StatScene
  | StepsScene
  | FeaturesScene
  | PhoneScene
  | MediaScene
  | CodeScene
  | CompareScene
  | QuoteScene
  | CtaScene;

export type SceneType = Scene["type"];

export interface ThemeOverrides {
  bg?: string;
  bg2?: string;
  surface?: string;
  primary?: string;
  accent?: string;
  text?: string;
  muted?: string;
  onPrimary?: string;
}

export interface CaptionCue {
  start: number;
  end: number;
  text: string;
  /** Exact per-word timing (e.g. from ElevenLabs alignment). Otherwise estimated. */
  words?: { text: string; start: number; end: number }[];
}

export interface ReelSpec {
  title?: string;
  theme?: ThemeName;
  themeOverrides?: ThemeOverrides;
  brand?: {
    name?: string;
    /** Logo image in public/. */
    logo?: string;
    url?: string;
  };
  fps?: number;
  width?: number;
  height?: number;
  /** Background music bed, auto-ducked under voiceover. */
  music?: { src: string; volume?: number; duck?: number };
  /** One voiceover for the whole reel (instead of per-scene clips). */
  voiceover?: { src: string; delay?: number; volume?: number };
  /** Captions with explicit timing, in seconds from reel start. */
  captions?: CaptionCue[];
  captionStyle?: "pop" | "bar" | "none";
  /** Thin segment indicator at the top. Default true. */
  progress?: boolean;
  /** Logo + name bar on every frame. Default false: the brand belongs on the end card. */
  brandBar?: boolean;
  scenes: Scene[];
}

/** Values computed in calculateMetadata (audio lengths etc). */
export interface ResolvedReel {
  spec: ReelSpec;
  fps: number;
  /** Per scene: duration in frames. */
  sceneFrames: number[];
  /** Per scene: transition frames INTO it (0 for the first). */
  transitionFrames: number[];
  /** Per scene: absolute start frame on the timeline. */
  sceneStarts: number[];
  /** Per scene: voiceover length in seconds (0 if none). */
  voSeconds: number[];
  /** Global voiceover length in seconds (0 if none). */
  globalVoSeconds: number;
  totalFrames: number;
}

export interface ReelProps extends Record<string, unknown> {
  spec: ReelSpec;
  resolved?: ResolvedReel;
}

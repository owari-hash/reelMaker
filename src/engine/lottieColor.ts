/**
 * Re-palette a Lottie animation to a theme, the way a designer would rather than a
 * flat hue swap:
 *   - greys/whites stay as they are
 *   - darks become near-neutral slate with a hint of the brand hue
 *   - light tints become soft, barely-tinted surfaces
 *   - mid-tones take the brand colour
 *   - the most vivid colours become the theme accent (the "energy" highlights)
 * Lightness is preserved, so shading and depth survive.
 */
import type { LottieAnimationData } from "@remotion/lottie";

type RGB = [number, number, number];

const rgbToHsl = (r: number, g: number, b: number): RGB => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
};

const hslToRgb = (h: number, s: number, l: number): RGB => {
  if (s === 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t: number) => {
    t = ((t % 1) + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
};

const parseColor = (c: string): RGB | null => {
  const s = c.trim();
  const hex3 = /^#([0-9a-f]{3})$/i.exec(s);
  if (hex3) {
    const [r, g, b] = hex3[1].split("").map((ch) => parseInt(ch + ch, 16) / 255);
    return [r, g, b];
  }
  const hex6 = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/i.exec(s);
  if (hex6) {
    const n = parseInt(hex6[1], 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const rgbMatch = /rgba?\(([^)]+)\)/i.exec(s);
  if (rgbMatch) {
    const parts = rgbMatch[1].trim().split(/[\s,/]+/).filter(Boolean).slice(0, 3).map((x) => parseFloat(x) / 255);
    if (parts.length === 3 && parts.every(Number.isFinite)) return parts as RGB;
  }
  return null;
};

export interface LottiePalette {
  primary: string;
  accent: string;
}

export const repaletteLottie = (data: LottieAnimationData, palette: LottiePalette): LottieAnimationData => {
  const primary = parseColor(palette.primary);
  const accent = parseColor(palette.accent);
  if (!primary || !accent) return data;
  const [ph, ps] = rgbToHsl(...primary);
  const [ah, as, al] = rgbToHsl(...accent);

  const map = (rgb: RGB): RGB => {
    const [, s, l] = rgbToHsl(...rgb);
    if (s < 0.12) return rgb; // neutrals
    // Ultra-vivid bright highlights -> accent; standard vivid fills stay on primary.
    if (s > 0.92 && l > 0.52 && l < 0.78) return hslToRgb(ah, Math.min(1, as), (al + l) / 2);
    let sat: number;
    if (l < 0.3) sat = Math.min(s, 0.22); // darks: slate with a hint of hue
    else if (l > 0.86) sat = Math.min(s, 0.3); // near-whites: soft tint
    else if (l > 0.68) sat = Math.min(s, 0.42) * Math.min(1, ps + 0.2); // light tints
    else sat = Math.min(s, ps); // mid-tones: respect theme primary saturation
    return hslToRgb(ph, sat, l);
  };

  const isRgb = (a: unknown): a is number[] =>
    Array.isArray(a) && a.length >= 3 && a.length <= 4 && a.every((x) => typeof x === "number") && a.slice(0, 3).every((x) => x >= 0 && x <= 1);
  const fix = (arr: number[]) => [...map([arr[0], arr[1], arr[2]]), ...arr.slice(3)];

  const fixColorProp = (prop: any) => {
    if (!prop || typeof prop !== "object") return;
    if (isRgb(prop.k)) prop.k = fix(prop.k);
    else if (Array.isArray(prop.k))
      for (const kf of prop.k) {
        if (kf && isRgb(kf.s)) kf.s = fix(kf.s);
        if (kf && isRgb(kf.e)) kf.e = fix(kf.e);
      }
  };
  const fixGradient = (g: any) => {
    const stops = g?.p ?? 0;
    const apply = (arr: number[]) => {
      for (let i = 0; i < stops * 4 && i + 3 < arr.length; i += 4) {
        const [r, gg, b] = map([arr[i + 1], arr[i + 2], arr[i + 3]]);
        arr[i + 1] = r;
        arr[i + 2] = gg;
        arr[i + 3] = b;
      }
    };
    if (Array.isArray(g?.k?.k) && typeof g.k.k[0] === "number") apply(g.k.k);
    else if (Array.isArray(g?.k?.k)) for (const kf of g.k.k) for (const key of ["s", "e"]) if (Array.isArray(kf?.[key])) apply(kf[key]);
  };
  const walk = (o: any) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== "object") return;
    if (o.ty === "fl" || o.ty === "st") fixColorProp(o.c);
    if (o.ty === "gf" || o.ty === "gs") fixGradient(o.g);
    Object.values(o).forEach(walk);
  };

  const copy = JSON.parse(JSON.stringify(data));
  walk(copy);
  return copy;
};

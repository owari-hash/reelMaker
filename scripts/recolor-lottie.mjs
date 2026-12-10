/**
 * Recolour a Lottie animation to a brand hue, keeping each colour's lightness and
 * saturation so shading and highlights survive. Greys/whites are left alone.
 *
 *   node scripts/recolor-lottie.mjs <in.json> <out.json> [--to=#1b7c4e] [--min-sat=0.12]
 */
import fs from "node:fs";

const [inFile, outFile, ...rest] = process.argv.slice(2);
if (!inFile || !outFile) {
  console.error("usage: node scripts/recolor-lottie.mjs <in.json> <out.json> [--to=#1b7c4e] [--min-sat=0.12]");
  process.exit(1);
}
const opt = (name, dflt) => rest.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? dflt;
const toHex = opt("to", "#1b7c4e");
const minSat = Number(opt("min-sat", "0.12"));

const rgbToHsl = (r, g, b) => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
};
const hslToRgb = (h, s, l) => {
  if (s === 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t) => {
    t = (t + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.replace("#", "").padEnd(6, "0").slice(i - 1, i + 1), 16) / 255);
const [targetHue] = rgbToHsl(...hex(toHex));

let changed = 0;
const recolor = (rgb) => {
  const [, s, l] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
  if (s < minSat) return rgb;
  changed++;
  return hslToRgb(targetHue, s, l).map((v) => Math.round(v * 1000) / 1000);
};
const isRgb = (a) => Array.isArray(a) && a.length >= 3 && a.length <= 4 && a.every((x) => typeof x === "number") && a.slice(0, 3).every((x) => x >= 0 && x <= 1);

/** Colour props: `c` on fills/strokes (static `k` or keyframed `s`/`e`), gradients `g.k`. */
const fixColorProp = (prop) => {
  if (!prop || typeof prop !== "object") return;
  if (isRgb(prop.k)) prop.k = [...recolor(prop.k), ...prop.k.slice(3)];
  else if (Array.isArray(prop.k)) {
    for (const kf of prop.k) {
      if (kf && isRgb(kf.s)) kf.s = [...recolor(kf.s), ...kf.s.slice(3)];
      if (kf && isRgb(kf.e)) kf.e = [...recolor(kf.e), ...kf.e.slice(3)];
    }
  }
};
const fixGradient = (g) => {
  // g = { p: stops, k: { k: [pos, r, g, b, pos, r, g, b, ..., alpha stops] } }
  const stops = g?.p;
  const apply = (arr) => {
    for (let i = 0; i < stops * 4; i += 4) {
      const [r, gg, b] = recolor([arr[i + 1], arr[i + 2], arr[i + 3]]);
      arr[i + 1] = r;
      arr[i + 2] = gg;
      arr[i + 3] = b;
    }
  };
  if (Array.isArray(g?.k?.k) && typeof g.k.k[0] === "number") apply(g.k.k);
  else if (Array.isArray(g?.k?.k)) for (const kf of g.k.k) for (const key of ["s", "e"]) if (Array.isArray(kf?.[key])) apply(kf[key]);
};

const walk = (o) => {
  if (Array.isArray(o)) return o.forEach(walk);
  if (!o || typeof o !== "object") return;
  if (["fl", "st"].includes(o.ty)) fixColorProp(o.c);
  if (["gf", "gs"].includes(o.ty)) fixGradient(o.g);
  if (o.ty === 1 && typeof o.sc === "string" && o.sc.startsWith("#")) {
    // solid layers
    const c = recolor(hex(o.sc));
    o.sc = "#" + c.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
  }
  Object.values(o).forEach(walk);
};

const data = JSON.parse(fs.readFileSync(inFile, "utf8"));
walk(data);
fs.writeFileSync(outFile, JSON.stringify(data));
console.log(`recoloured ${changed} colours to hue of ${toHex} -> ${outFile}`);

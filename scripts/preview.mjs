/**
 * Render stills across a reel (fast check without rendering the video).
 *
 *   node scripts/preview.mjs <compositionId|spec.json> [frames=8 | t1,t2,...] [outDir]
 *
 * Frames are sampled at the middle of every scene (plus evenly if more are asked).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const [target = "eplug-promo", countArg = "8", outArg] = process.argv.slice(2);
// Either a frame count ("8") or explicit times in seconds ("1.5,4,9.2").
const times = countArg.includes(",") ? countArg.split(",").map(Number) : null;
const count = times ? times.length : Math.max(1, Number(countArg) || 8);

let compositionId = target;
let inputProps;
if (target.endsWith(".json")) {
  const spec = JSON.parse(fs.readFileSync(path.resolve(target), "utf8"));
  compositionId = "Reel";
  inputProps = { spec: spec.spec ?? spec };
}

const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts") });
const composition = await selectComposition({ serveUrl, id: compositionId, inputProps });
const total = composition.durationInFrames;
const frames = times
  ? times.map((t) => Math.min(total - 1, Math.round(t * composition.fps)))
  : Array.from({ length: count }, (_, i) => Math.min(total - 1, Math.round(((i + 0.5) / count) * total)));

const outDir = path.resolve(outArg ?? path.join(root, "out", "preview", compositionId));
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
for (const [i, frame] of frames.entries()) {
  await renderStill({
    composition,
    serveUrl,
    frame,
    output: path.join(outDir, `${String(i).padStart(2, "0")}-f${frame}.png`),
    inputProps: composition.props,
    scale: 0.5,
  });
}
console.log(`${count} stills -> ${outDir} (${(total / composition.fps).toFixed(1)}s, ${total} frames)`);

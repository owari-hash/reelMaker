/**
 * Render a reel to MP4.
 *
 *   node scripts/render.mjs <compositionId | path/to/spec.json> [out.mp4]
 *
 * A composition id is a file name in reels/ (e.g. eplug-promo). A spec path can
 * live anywhere; it's rendered through the generic "Reel" composition.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [target, outArg] = process.argv.slice(2);
if (!target) {
  console.error("usage: node scripts/render.mjs <compositionId|spec.json> [out.mp4]");
  process.exit(1);
}

const args = ["remotion", "render", "src/index.ts"];
let name = target;
if (target.endsWith(".json")) {
  const raw = JSON.parse(fs.readFileSync(path.resolve(target), "utf8"));
  const propsFile = path.join(root, "out", `.props-${process.pid}.json`);
  fs.mkdirSync(path.dirname(propsFile), { recursive: true });
  fs.writeFileSync(propsFile, JSON.stringify({ spec: raw.spec ?? raw }));
  args.push("Reel", `--props=${propsFile}`);
  name = path.basename(target, ".json");
  process.on("exit", () => fs.rmSync(propsFile, { force: true }));
} else {
  args.push(target);
}
const out = outArg ?? path.join("out", `${name}.mp4`);
args.push(out, "--codec=h264", "--crf=18");

const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const res = spawnSync(npx, args, { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
process.exit(res.status ?? 1);

/** List the ElevenLabs voices on your account: `npm run voices`. Put the id in .env or a brief. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envFile = path.join(root, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (m) process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, "");
  }
}
if (!process.env.ELEVENLABS_API_KEY) {
  console.error("ELEVENLABS_API_KEY is not set. Add it to .env (see .env.example).");
  process.exit(1);
}
const res = await fetch("https://api.elevenlabs.io/v1/voices", { headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY } });
if (!res.ok) {
  console.error(`ElevenLabs /voices -> ${res.status}: ${(await res.text()).slice(0, 300)}`);
  process.exit(1);
}
const { voices } = await res.json();
for (const v of voices) console.log(`${v.voice_id}  ${v.name}  (${v.category ?? "?"})`);

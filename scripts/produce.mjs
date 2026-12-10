/**
 * One brief in, a folder of finished reels out.
 *
 *   node scripts/produce.mjs briefs/<id>.json [design] [--no-render] [--force-voice]
 *   npm run produce -- briefs/<id>.json clean        (render just the "clean" design)
 *
 *  1. Voice: ElevenLabs TTS from `script` (or an existing `audio` file you made yourself).
 *  2. Word timings: ElevenLabs alignment. Offline fallback: estimated from pauses in the audio.
 *  3. Captions: phrase cues with exact per-word timing (+ captions.srt).
 *  4. Specs: one reel per design in reels/<id>/, scenes pinned to the words they `cue` on.
 *  5. Renders: productions/<id>/<id>-<design>.mp4, next to voice.mp3 and captions.srt.
 *
 * The voice is cached by a hash of script + voice settings, so re-running to tweak
 * designs never re-bills ElevenLabs. Pass --force-voice to regenerate it anyway.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://api.elevenlabs.io/v1";

/* ------------------------------------------------------------------ setup */

const loadEnv = () => {
  const file = path.join(root, ".env");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (m && !line.trim().startsWith("#")) process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, "");
  }
};
loadEnv();

const args = process.argv.slice(2);
const briefPath = args.find((a) => !a.startsWith("--"));
const flag = (name) => args.includes(`--${name}`);
// Design to render: `produce.mjs brief.json clean`. (`--only=` also works with plain node,
// but npm has its own --only option and swallows it under `npm run`.)
const positional = args.filter((a) => !a.startsWith("--"));
const only = positional[1] ?? args.find((a) => a.startsWith("--only=") || a.startsWith("--design="))?.split("=")[1];
if (!briefPath) {
  console.error("usage: node scripts/produce.mjs briefs/<id>.json [design] [--no-render] [--force-voice]");
  process.exit(1);
}

const brief = JSON.parse(fs.readFileSync(path.resolve(briefPath), "utf8"));
const id = slug(brief.id ?? path.basename(briefPath, ".json"));
const prodDir = path.join(root, "productions", id);
const publicRel = `productions/${id}`;
const publicDir = path.join(root, "public", publicRel);
fs.mkdirSync(prodDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

const log = (...m) => console.log(`[${id}]`, ...m);

function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

/** Audio tags like [excited] steer the voice but aren't spoken or captioned. */
const stripTags = (t) => t.replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();

/**
 * `{display|spoken}`: the voice reads `spoken`, subtitles show `display`.
 * e.g. {8888-7207|наян найм наян найм далан хоёр тэг долоо}
 */
const SAY = /\{([^{}|]+)\|([^{}]+)\}/g;
const toSpoken = (t) => t.replace(SAY, (_, _d, spoken) => spoken);
const sayGroups = (t) => [...t.matchAll(SAY)].map((m) => ({ display: m[1].trim(), spoken: m[2].trim() }));

const ffmpegDir = path.join(
  root,
  "node_modules",
  "@remotion",
  process.platform === "win32" ? "compositor-win32-x64-msvc" : process.platform === "darwin" ? `compositor-darwin-${process.arch}` : `compositor-linux-${process.arch}-gnu`
);
const ffBin = (name) => path.join(ffmpegDir, process.platform === "win32" ? `${name}.exe` : name);

const audioSeconds = (file) =>
  Number(execFileSync(ffBin("ffprobe"), ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file]).toString().trim());

/* ------------------------------------------------------------- elevenlabs */

const apiKey = () => {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error("ELEVENLABS_API_KEY is not set. Add it to .env (see .env.example).");
  return key;
};

async function eleven(pathname, init) {
  const res = await fetch(`${API}${pathname}`, { ...init, headers: { "xi-api-key": apiKey(), ...(init?.headers ?? {}) } });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    let reason = body.slice(0, 400);
    try {
      reason = JSON.parse(body).detail?.message ?? reason;
    } catch {}
    const err = new Error(`ElevenLabs ${pathname.split("?")[0]} -> ${res.status}: ${reason}`);
    err.status = res.status;
    throw err;
  }
  return res;
}

const voiceConfig = (override = {}) => {
  const v = { ...(brief.voice ?? {}), ...(override ?? {}) };
  return {
    voiceId: v.voiceId || process.env.ELEVENLABS_VOICE_ID || undefined,
    model: v.model || process.env.ELEVENLABS_MODEL || "eleven_v4",
    languageCode: v.languageCode,
    settings: {
      stability: v.stability ?? 0.32,
      similarity_boost: v.similarity ?? 0.56,
      style: v.style ?? 0,
      speed: v.speed ?? 1,
      use_speaker_boost: v.speakerBoost ?? true,
    },
  };
};

/** Returns character alignment when the model supports it, else null (audio is still saved). */
async function synthesize(text, outFile, voiceOverride) {
  const v = voiceConfig(voiceOverride);
  if (!v.voiceId) throw new Error("No voice: set brief.voice.voiceId or ELEVENLABS_VOICE_ID (run `npm run voices` to list yours).");
  const body = JSON.stringify({
    text,
    model_id: v.model,
    voice_settings: v.settings,
    ...(v.languageCode ? { language_code: v.languageCode } : {}),
  });
  const headers = { "Content-Type": "application/json" };
  try {
    const res = await eleven(`/text-to-speech/${v.voiceId}/with-timestamps?output_format=mp3_44100_128`, { method: "POST", headers, body });
    const json = await res.json();
    fs.writeFileSync(outFile, Buffer.from(json.audio_base64, "base64"));
    return json.alignment ?? json.normalized_alignment ?? null;
  } catch (err) {
    if (err.status !== 400 && err.status !== 422) throw err;
    // Some models can't return timestamps; fall back to plain TTS + forced alignment.
    log(`with-timestamps unavailable for ${v.model}, using plain TTS`);
    const res = await eleven(`/text-to-speech/${v.voiceId}?output_format=mp3_44100_128`, { method: "POST", headers, body });
    fs.writeFileSync(outFile, Buffer.from(await res.arrayBuffer()));
    return null;
  }
}

/** Character alignment -> words, skipping [audio tags]. */
function wordsFromAlignment(al) {
  const words = [];
  let cur = null;
  let depth = 0;
  al.characters.forEach((ch, i) => {
    if (ch === "[") depth++;
    if (depth > 0) {
      if (ch === "]") depth--;
      return;
    }
    if (/\s/.test(ch)) {
      if (cur) words.push(cur);
      cur = null;
      return;
    }
    const s = al.character_start_times_seconds[i];
    const e = al.character_end_times_seconds[i];
    if (!cur) cur = { text: ch, start: s, end: e };
    else {
      cur.text += ch;
      cur.end = e;
    }
  });
  if (cur) words.push(cur);
  return words;
}

async function forcedAlign(audioFile, text) {
  const form = new FormData();
  form.append("file", new Blob([fs.readFileSync(audioFile)]), path.basename(audioFile));
  form.append("text", text);
  const res = await eleven("/forced-alignment", { method: "POST", body: form });
  const json = await res.json();
  return json.words.map((w) => ({ text: w.text.trim(), start: w.start, end: w.end })).filter((w) => w.text);
}

/* ------------------------------------------------ offline timing fallback */

/** Speech segments from the waveform: [start, end] in seconds, split on pauses. */
function speechSegments(audioFile) {
  const wav = path.join(prodDir, ".analysis.wav");
  execFileSync(ffBin("ffmpeg"), ["-v", "error", "-y", "-i", audioFile, "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav]);
  const buf = fs.readFileSync(wav);
  fs.rmSync(wav, { force: true });
  let off = 12;
  while (off < buf.length - 8 && buf.toString("ascii", off, off + 4) !== "data") off += 8 + buf.readUInt32LE(off + 4);
  const pcm = new Int16Array(buf.buffer, buf.byteOffset + off + 8, Math.floor((buf.length - off - 8) / 2));
  const win = 160; // 10 ms
  const voiced = [];
  for (let i = 0; i + win <= pcm.length; i += win) {
    let sum = 0;
    for (let j = i; j < i + win; j++) sum += (pcm[j] / 32768) ** 2;
    voiced.push(20 * Math.log10(Math.sqrt(sum / win) + 1e-9) > -40);
  }
  const pauses = [];
  let s = null;
  voiced.forEach((v, i) => {
    if (!v && s === null) s = i;
    if (v && s !== null) {
      if (i - s >= 10) pauses.push([s / 100, i / 100]);
      s = null;
    }
  });
  const first = voiced.indexOf(true) / 100;
  const last = (voiced.lastIndexOf(true) + 1) / 100;
  return { first, last, pauses: pauses.filter(([a, b]) => a > first && b < last) };
}

/** Phrases (split on punctuation) are snapped to the longest pauses; words inside share time by length. */
function estimateWords(audioFile, text) {
  const { first, last, pauses } = speechSegments(audioFile);
  const phrases = text.split(/(?<=[.,!?;:…])\s+/).map((p) => p.split(/\s+/).filter(Boolean)).filter((p) => p.length);
  const cuts = [...pauses]
    .sort((a, b) => b[1] - b[0] - (a[1] - a[0]))
    .slice(0, phrases.length - 1)
    .sort((a, b) => a[0] - b[0]);
  const words = [];
  phrases.forEach((p, i) => {
    const start = i === 0 ? first : cuts[i - 1]?.[1] ?? first;
    const end = i === phrases.length - 1 ? last : cuts[i]?.[0] ?? last;
    const weights = p.map((w) => w.length + 1);
    const total = weights.reduce((a, b) => a + b, 0);
    let t = start;
    p.forEach((w, j) => {
      const d = ((end - start) * weights[j]) / total;
      words.push({ text: w, start: +t.toFixed(3), end: +(t + d).toFixed(3) });
      t += d;
    });
  });
  return words;
}

/* --------------------------------------------------------------- captions */

/** Cues end at punctuation/pauses; long phrases are split into balanced parts at their biggest gaps. */
function buildCues(words) {
  const phrases = [];
  let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (!next || /[.!?,;:…]$/.test(w.text) || next.start - w.end > 0.35) {
      phrases.push(cur);
      cur = [];
    }
  });
  const MAX = 6;
  const split = (p) => {
    if (p.length <= MAX) return [p];
    // Best cut near the middle: prefer real pauses, then balance.
    let best = Math.ceil(p.length / 2);
    let bestScore = -Infinity;
    for (let k = 2; k <= p.length - 2; k++) {
      const gap = p[k].start - p[k - 1].end;
      const score = gap * 10 - Math.abs(k - p.length / 2) * 0.15;
      if (score > bestScore) {
        bestScore = score;
        best = k;
      }
    }
    return [...split(p.slice(0, best)), ...split(p.slice(best))];
  };
  return phrases.flatMap(split).map((ws) => ({
    start: ws[0].start,
    end: ws[ws.length - 1].end,
    text: ws.map((w) => w.text).join(" "),
    words: ws,
  }));
}

const srtTime = (t) => {
  const ms = Math.round(t * 1000);
  const p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const toSrt = (cues) => cues.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join("\n");

/* ----------------------------------------------------------- scene cueing */

const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** Find where `phrase` is spoken, searching from word index `from`. */
function findCue(words, phrase, from) {
  const target = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = from; i < words.length; i++) {
    if (target.every((t, k) => words[i + k] && norm(words[i + k].text).startsWith(t))) return i;
  }
  return -1;
}

/* ------------------------------------------------------------------- main */

async function main() {
  const voiceFile = path.join(publicDir, "voice.mp3");
  const metaFile = path.join(prodDir, "meta.json");
  const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, "utf8")) : {};
  if (!stripTags(brief.script ?? "")) throw new Error("brief.script is empty");

  // 1. Voice: the main script plus an optional outro (e.g. contact details),
  // each generated or supplied separately, then joined into voice.mp3.
  const parts = [{ key: "main", script: brief.script, audio: brief.audio, voice: null }];
  if (brief.outro) {
    const o = typeof brief.outro === "string" ? { script: brief.outro } : brief.outro;
    parts.push({ key: "outro", script: o.script, audio: o.audio, voice: o.voice ?? null });
  }
  let alignment = null;
  const partHash = (part) =>
    crypto.createHash("sha1").update(JSON.stringify({ script: part.script, audio: part.audio, voice: part.audio ? null : voiceConfig(part.voice) })).digest("hex");
  const voiceHash = crypto.createHash("sha1").update(parts.map(partHash).join(":")).digest("hex");
  meta.parts ??= {};
  let changed = false;
  for (const part of parts) {
    const file = path.join(publicDir, `${part.key}.mp3`);
    const h = partHash(part);
    if (meta.parts[part.key] === h && fs.existsSync(file) && !flag("force-voice")) {
      log(`voice/${part.key}: cached`);
      continue;
    }
    changed = true;
    if (part.audio) {
      fs.copyFileSync(path.resolve(path.dirname(path.resolve(briefPath)), part.audio), file);
      log(`voice/${part.key}: using ${part.audio}`);
    } else {
      const pv = voiceConfig(part.voice);
      log(`voice/${part.key}: ElevenLabs ${pv.model} (${pv.voiceId}) ...`);
      const al = await synthesize(toSpoken(part.script), file, part.voice);
      if (parts.length === 1) alignment = al;
    }
    meta.parts[part.key] = h;
  }
  const cached = !changed && meta.voiceHash === voiceHash && fs.existsSync(voiceFile);
  if (!cached) {
    if (parts.length === 1) {
      fs.copyFileSync(path.join(publicDir, "main.mp3"), voiceFile);
    } else {
      // Short breath between the main read and the outro.
      execFileSync(ffBin("ffmpeg"), [
        "-v", "error", "-y",
        "-i", path.join(publicDir, "main.mp3"),
        "-i", path.join(publicDir, "outro.mp3"),
        "-filter_complex", "[0:a]aformat=sample_rates=44100:channel_layouts=mono,apad=pad_dur=0.45[a];[1:a]aformat=sample_rates=44100:channel_layouts=mono[b];[a][b]concat=n=2:v=0:a=1",
        "-c:a", "libmp3lame", "-b:a", "160k",
        voiceFile,
      ]);
    }
  }
  const fullScript = parts.map((p) => p.script).join(" ");
  const spoken = stripTags(toSpoken(fullScript));
  const duration = audioSeconds(voiceFile);
  log(`voice: ${duration.toFixed(2)}s`);

  // 2. Word timings
  let words;
  let timingSource;
  // Reuse cached timings, unless they were only estimated and a key is now available.
  const upgradeable = meta.timingSource === "estimated-from-pauses" && process.env.ELEVENLABS_API_KEY;
  if (cached && meta.words?.length && !upgradeable) {
    words = meta.words;
    timingSource = meta.timingSource;
  } else if (alignment) {
    words = wordsFromAlignment(alignment);
    timingSource = "elevenlabs-tts";
  } else if (process.env.ELEVENLABS_API_KEY) {
    try {
      words = await forcedAlign(voiceFile, spoken);
      timingSource = "elevenlabs-forced-alignment";
    } catch (err) {
      log(`forced alignment failed: ${err.message}
  -> estimating from pauses instead`);
    }
  }
  if (!words) {
    words = estimateWords(voiceFile, spoken);
    timingSource = "estimated-from-pauses";
  }
  log(`timing: ${words.length} words (${timingSource})`);
  fs.writeFileSync(metaFile, JSON.stringify({ voiceHash, parts: meta.parts, timingSource, duration, words }, null, 2));

  // Collapse `{display|spoken}` groups back into one displayed token.
  let cursorSay = 0;
  for (const g of sayGroups(fullScript)) {
    const n = g.spoken.split(/\s+/).filter(Boolean).length;
    const at = findCue(words, g.spoken, cursorSay);
    if (at < 0) {
      log(`warning: couldn't find "${g.spoken}" in the timed words`);
      continue;
    }
    const tail = words[at + n - 1]?.text ?? "";
    const punct = (/[.,!?;:…]+$/.exec(tail) ?? [""])[0];
    words = [...words.slice(0, at), { text: g.display + punct, start: words[at].start, end: words[at + n - 1].end }, ...words.slice(at + n)];
    cursorSay = at + 1;
  }

  // Lone punctuation tokens ("–", "—") ride along with the word before them.
  words = words.reduce((acc, w) => {
    if (acc.length && /^[\p{P}\p{S}]+$/u.test(w.text)) {
      const prev = acc[acc.length - 1];
      acc[acc.length - 1] = { ...prev, text: `${prev.text} ${w.text}`, end: w.end };
    } else acc.push(w);
    return acc;
  }, []);

  // 3. Captions. `replace` fixes display spellings (e.g. "И-плаг" -> "Eplug") without
  // touching what the voice says.
  const replace = Object.entries(brief.replace ?? {});
  const display = (s) => replace.reduce((acc, [from, to]) => acc.split(from).join(to), s);
  // The outro (contact details) has no subtitles unless the brief sets outro.captions: true;
  // its words still count for scene cues.
  const outroCfg = typeof brief.outro === "object" ? brief.outro : {};
  const outroStart = brief.outro && outroCfg.captions !== true ? audioSeconds(path.join(publicDir, "main.mp3")) : Infinity;
  const cues = buildCues(words.filter((w) => w.start < outroStart).map((w) => ({ ...w, text: display(w.text) })));
  fs.writeFileSync(path.join(prodDir, "captions.srt"), toSrt(cues));
  fs.writeFileSync(path.join(prodDir, "captions.json"), JSON.stringify(cues, null, 2));
  fs.copyFileSync(voiceFile, path.join(prodDir, "voice.mp3"));

  // 4. Specs, one per design
  const designs =
    brief.designs ??
    (brief.themes ?? ["electric"]).map((theme) => ({ name: theme, theme, scenes: brief.scenes }));
  const specDir = path.join(root, "reels", id);
  fs.rmSync(specDir, { recursive: true, force: true });
  fs.mkdirSync(specDir, { recursive: true });

  const made = [];
  for (const d of designs) {
    const name = slug(d.name ?? d.theme);
    let cursor = 0;
    const scenes = (d.scenes ?? brief.scenes).map((raw, i) => {
      const { cue, ...scene } = raw;
      if (cue && i > 0) {
        const at = findCue(words, cue, cursor);
        if (at < 0) throw new Error(`design "${name}" scene ${i}: cue "${cue}" isn't in the script`);
        cursor = at + 1;
        scene.start = Math.max(0, +(words[at].start - 0.2).toFixed(2));
      }
      // Items with their own `cue` (pillars) land when their words are spoken. The scene's
      // frame 0 sits ~0.3s before `start` because the transition is centred on it.
      if (Array.isArray(scene.items)) {
        const zero = (scene.start ?? 0) - 0.3;
        scene.items = scene.items.map(({ cue: itemCue, ...item }) => {
          if (!itemCue) return item;
          const k = findCue(words, itemCue, Math.max(0, cursor - 1));
          if (k < 0) throw new Error(`design "${name}" scene ${i}: item cue "${itemCue}" isn't in the script`);
          return { ...item, at: Math.max(0, +(words[k].start - zero - 0.1).toFixed(2)) };
        });
      }
      return scene;
    });
    if (scenes.length && scenes[scenes.length - 1].duration === undefined) scenes[scenes.length - 1].duration = 2.5;
    const spec = {
      title: `${brief.title ?? id} · ${d.name ?? d.theme}`,
      theme: d.theme,
      ...(d.themeOverrides ? { themeOverrides: d.themeOverrides } : {}),
      brand: brief.brand,
      voiceover: { src: `${publicRel}/voice.mp3` },
      ...(brief.music ? { music: brief.music } : {}),
      ...(brief.brandBar ? { brandBar: true } : {}),
      captions: cues,
      captionStyle: d.captionStyle ?? brief.captionStyle ?? "pop",
      scenes,
    };
    fs.writeFileSync(path.join(specDir, `${name}.json`), JSON.stringify(spec, null, 2) + "\n");
    made.push(name);
  }
  log(`specs: reels/${id}/{${made.join(",")}}.json`);

  // 5. Renders
  if (flag("no-render")) return;
  for (const name of made) {
    if (only && only !== name) continue;
    const out = path.join(prodDir, `${id}-${name}.mp4`);
    log(`render: ${path.relative(root, out)}`);
    const res = spawnSync(process.execPath, [path.join(root, "scripts", "render.mjs"), `${id}-${name}`, out], { cwd: root, stdio: "inherit" });
    if (res.status !== 0) throw new Error(`render failed for ${name}`);
  }
  if (only && !made.includes(only)) throw new Error(`No design "${only}". Designs: ${made.join(", ")}`);
  log(`done -> ${path.relative(root, prodDir)}`);
}

main().catch((err) => {
  console.error(`[${id}] ${err.message}`);
  process.exit(1);
});

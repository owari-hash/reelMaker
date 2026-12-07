import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const SAMPLE_RATE = 44100;
const DURATION_SEC = 18.0;
const TOTAL_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);
const BPM = 124;
const BEAT_SEC = 60 / BPM;

const left = new Float32Array(TOTAL_SAMPLES);
const right = new Float32Array(TOTAL_SAMPLES);

function addSample(idx, l, r = l) {
  if (idx >= 0 && idx < TOTAL_SAMPLES) {
    left[idx] += l;
    right[idx] += r;
  }
}

function env(t, dur, attack = 0.01, release = 0.05) {
  if (t < 0 || t > dur) return 0;
  const a = attack > 0 ? Math.min(1, t / attack) : 1;
  const r = release > 0 ? Math.min(1, (dur - t) / release) : 1;
  return a * r;
}

// Deterministic pseudo-random for crisp hats/whooshes
let seed = 1337;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

// 1. Punchy electronic kick
function addKick(startSec, gain = 0.42) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const dur = 0.28;
  const len = Math.floor(dur * SAMPLE_RATE);
  let phase = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 46 + 135 * Math.exp(-t * 34);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const click = Math.sin(2 * Math.PI * 1800 * t) * Math.exp(-t * 140) * 0.18;
    const body = Math.tanh(Math.sin(phase) * 1.4) * Math.exp(-t * 11);
    const s = (body + click) * env(t, dur, 0.002, 0.04) * gain;
    addSample(start + i, s, s);
  }
}

// 2. Crisp clap / snare
function addClap(startSec, gain = 0.18) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const dur = 0.18;
  const len = Math.floor(dur * SAMPLE_RATE);
  let hp = 0;
  let prev = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const n = rand();
    hp = 0.75 * (hp + n - prev);
    prev = n;
    const burst =
      (t < 0.012 ? 1.0 : t < 0.026 ? 0.65 : 1.0) * Math.exp(-t * 22);
    const tone = Math.sin(2 * Math.PI * 195 * t) * Math.exp(-t * 30) * 0.4;
    const s = (hp * burst + tone) * gain;
    addSample(start + i, s * 0.96, s * 1.04);
  }
}

// 3. Tight hi-hat
function addHat(startSec, open = false, gain = 0.075) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const dur = open ? 0.16 : 0.055;
  const len = Math.floor(dur * SAMPLE_RATE);
  let hp = 0;
  let prev = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const n = rand();
    hp = 0.88 * (hp + n - prev);
    prev = n;
    const decay = open ? 18 : 65;
    const s = hp * Math.exp(-t * decay) * gain;
    addSample(start + i, s * 0.9, s * 1.1);
  }
}

// 4. Deep cinematic sub-drop / impact
function addImpact(startSec, gain = 0.45) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const dur = 1.25;
  const len = Math.floor(dur * SAMPLE_RATE);
  let phase = 0;
  let lp = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 38 + 90 * Math.exp(-t * 7.5);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const sub = Math.tanh(Math.sin(phase) * 1.5) * Math.exp(-t * 2.4);
    lp += 0.08 * (rand() - lp);
    const air = lp * Math.exp(-t * 6.0) * 0.4;
    const s = (sub + air) * env(t, dur, 0.004, 0.25) * gain;
    addSample(start + i, s, s);
  }
}

// 5. Stereo riser + whoosh
function addWhoosh(startSec, dur = 0.44, gain = 0.24) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(dur * SAMPLE_RATE);
  let lpL = 0;
  let lpR = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const norm = t / dur;
    const e = Math.sin(Math.PI * norm) ** 1.4;
    const cutoff = 0.03 + 0.30 * Math.sin(Math.PI * norm) ** 1.2;
    lpL += cutoff * (rand() - lpL);
    lpR += cutoff * (rand() - lpR);
    const sweep = Math.sin(2 * Math.PI * (100 + 280 * norm * norm) * t) * 0.22;
    addSample(start + i, (lpL + sweep) * e * gain, (lpR + sweep) * e * gain);
  }
}

// 6. Tactile glass UI pop (for station cards & steps)
function addGlassPop(startSec, freq = 660, dur = 0.14, gain = 0.24, pan = 0) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(dur * SAMPLE_RATE);
  const lGain = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const rGain = gain * Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const f = freq * (1 + 0.42 * Math.exp(-t * 50));
    const fundamental = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 26);
    const harmonic = Math.sin(2 * Math.PI * f * 2.0 * t) * Math.exp(-t * 42) * 0.35;
    const s = (fundamental + harmonic) * env(t, dur, 0.002, 0.03);
    addSample(start + i, s * lGain, s * rGain);
  }
}

// 7. EV Turbo-Charge sweep (Scene 2: 3.67s -> 6.8s)
function addChargeSweep(startSec, dur = 2.8, gain = 0.20) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(dur * SAMPLE_RATE);
  let p1 = 0;
  let p2 = 0;
  let p3 = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const norm = t / dur;
    const freq = 110 + 440 * (norm ** 1.45);
    p1 += (2 * Math.PI * freq) / SAMPLE_RATE;
    p2 += (2 * Math.PI * freq * 1.5) / SAMPLE_RATE;
    p3 += (2 * Math.PI * freq * 2.0) / SAMPLE_RATE;
    const e = env(t, dur, 0.15, 0.35);
    const s =
      (0.55 * Math.sin(p1) + 0.3 * Math.sin(p2) + 0.15 * Math.sin(p3)) *
      e *
      gain;
    const pan = 0.15 * Math.sin(2 * Math.PI * 3.0 * t);
    addSample(start + i, s * (1 - pan), s * (1 + pan));
  }
}

// 8. Shimmering harmonic chord chime (Hook & CTA)
function addShimmerChord(startSec, freqs, dur = 2.4, gain = 0.18) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(dur * SAMPLE_RATE);

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const e = env(t, dur, 0.02, dur * 0.72) * Math.exp(-t * 1.65);
    let l = 0;
    let r = 0;
    for (let k = 0; k < freqs.length; k++) {
      const f = freqs[k];
      const detune = 1 + (k % 2 === 0 ? 0.0025 : -0.0025);
      const v1 = Math.sin(2 * Math.PI * f * t);
      const v2 = Math.sin(2 * Math.PI * f * detune * t);
      const oct = Math.sin(2 * Math.PI * f * 2 * t) * 0.18 * Math.exp(-t * 2.5);
      l += (v1 + oct) / freqs.length;
      r += (v2 + oct) / freqs.length;
    }
    addSample(start + i, l * e * gain, r * e * gain);
  }
}

// 9. Pluck arpeggio note
function addPluck(startSec, freq, dur = 0.24, gain = 0.11, pan = 0) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(dur * SAMPLE_RATE);
  const lGain = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const rGain = gain * Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const bright = Math.exp(-t * 18);
    const s =
      (Math.sin(2 * Math.PI * freq * t) +
        0.45 * bright * Math.sin(2 * Math.PI * freq * 2 * t) +
        0.2 * bright * Math.sin(2 * Math.PI * freq * 3 * t)) *
      Math.exp(-t * 10) *
      env(t, dur, 0.004, 0.04);
    addSample(start + i, s * lGain, s * rGain);
  }
}

// 10. Warm sidechained electronic pad & bassline across 18s
function addMusicBed() {
  // Progression: Am9 (0-4.5s) -> Fmaj7 (4.5-9s) -> Cmaj9 (9-13.5s) -> G6 (13.5-18s)
  const chords = [
    { start: 0.0, end: 4.5, bass: 110.0, notes: [220.0, 261.63, 329.63, 392.0, 493.88] },
    { start: 4.5, end: 9.0, bass: 87.31, notes: [174.61, 220.0, 261.63, 329.63, 392.0] },
    { start: 9.0, end: 13.5, bass: 130.81, notes: [261.63, 329.63, 392.0, 493.88, 587.33] },
    { start: 13.5, end: 18.0, bass: 98.0, notes: [196.0, 246.94, 293.66, 329.63, 392.0] },
  ];

  for (const ch of chords) {
    const sIdx = Math.floor(ch.start * SAMPLE_RATE);
    const eIdx = Math.floor(ch.end * SAMPLE_RATE);
    for (let i = sIdx; i < eIdx && i < TOTAL_SAMPLES; i++) {
      const t = i / SAMPLE_RATE;
      const localT = t - ch.start;
      const dur = ch.end - ch.start;
      const chEnv = env(localT, dur, 0.18, 0.25);
      const beatPhase = (t % BEAT_SEC) / BEAT_SEC;
      // Sidechain pump on active beat sections (3.6s - 15.0s)
      const sidechain =
        t >= 3.5 && t <= 15.2 ? 0.35 + 0.65 * Math.min(1, beatPhase * 2.2) : 0.9;

      let lPad = 0;
      let rPad = 0;
      for (let k = 0; k < ch.notes.length; k++) {
        const f = ch.notes[k];
        lPad += Math.sin(2 * Math.PI * f * t) / ch.notes.length;
        rPad += Math.sin(2 * Math.PI * (f * 1.003) * t) / ch.notes.length;
      }

      // Warm bass
      const bass =
        (Math.sin(2 * Math.PI * ch.bass * t) +
          0.25 * Math.sin(2 * Math.PI * ch.bass * 2 * t)) *
        0.55;

      const globalFade = env(t, DURATION_SEC, 0.08, 0.75);
      const l = (lPad * 0.16 + bass * 0.13) * chEnv * sidechain * globalFade;
      const r = (rPad * 0.16 + bass * 0.13) * chEnv * sidechain * globalFade;
      addSample(i, l, r);
    }
  }

  // Drum groove (Kick, Clap, Hats)
  const totalBeats = Math.floor(DURATION_SEC / BEAT_SEC);
  for (let b = 0; b < totalBeats; b++) {
    const t = b * BEAT_SEC;
    // Scene 1: soft pulse kicks on 0, 2, 4, 6
    if (t < 3.4) {
      if (b % 2 === 0) addKick(t, 0.28);
      addHat(t + BEAT_SEC * 0.5, false, 0.045);
    } else if (t >= 3.6 && t < 14.8) {
      // Main groove: 4-on-the-floor kick, clap on 2 & 4, 16th hats
      addKick(t, 0.42);
      if (b % 2 === 1) addClap(t, 0.19);
      addHat(t, false, 0.05);
      addHat(t + BEAT_SEC * 0.25, false, 0.035);
      addHat(t + BEAT_SEC * 0.5, b % 4 === 3, 0.08);
      addHat(t + BEAT_SEC * 0.75, false, 0.04);
    } else if (t >= 14.8 && t < 16.5) {
      // Outro resolve beat
      if (b % 2 === 0) addKick(t, 0.30);
    }
  }

  // Melodic arp sparkles during Scene 2 & 3 (3.8s -> 11.0s)
  const arpNotes = [440, 523.25, 659.25, 783.99, 659.25, 523.25];
  let step = 0;
  for (let t = 3.85; t < 10.9; t += BEAT_SEC * 0.5) {
    const freq = arpNotes[step % arpNotes.length];
    const pan = step % 2 === 0 ? -0.35 : 0.35;
    addPluck(t, freq, 0.22, 0.095, pan);
    step++;
  }
}

// ---- BUILD FULL 18s COMMERCIAL MIX ----
addMusicBed();

// Scene 1: Hook (0 frames = 0.00s)
addImpact(0.0, 0.44);
addShimmerChord(0.04, [220.0, 329.63, 440.0, 493.88, 659.25], 1.5, 0.19);
addGlassPop(0.27, 587.33, 0.14, 0.22); // Headline enter (frame 8)

// Scene 2: 180kW Speed (110 frames = 3.67s)
addWhoosh(3.38, 0.35, 0.26);
addImpact(3.67, 0.42);
addChargeSweep(3.75, 2.7, 0.21);
addShimmerChord(6.40, [523.25, 659.25, 783.99, 1046.5], 0.9, 0.16); // Peak charge ding

// Scene 3: Stations (220 frames = 7.33s)
addWhoosh(7.05, 0.35, 0.24);
addImpact(7.33, 0.34);
addGlassPop(7.38, 659.25, 0.12, 0.24, -0.3); // Card 1
addGlassPop(7.71, 739.99, 0.12, 0.24, 0.3);  // Card 2
addGlassPop(8.05, 830.61, 0.12, 0.24, -0.3); // Card 3
addGlassPop(8.38, 987.77, 0.14, 0.25, 0.3);  // Card 4

// Scene 4: 3 Steps (330 frames = 11.00s)
addWhoosh(10.72, 0.35, 0.24);
addImpact(11.00, 0.36);
addGlassPop(11.04, 587.33, 0.16, 0.28, -0.2); // Step 01 (D5)
addGlassPop(11.50, 659.25, 0.16, 0.28, 0.2);  // Step 02 (E5)
addGlassPop(11.96, 783.99, 0.18, 0.30, 0.0);  // Step 03 (G5)

// Scene 5: CTA Outro (445 frames = 14.83s)
addWhoosh(14.50, 0.40, 0.28);
addImpact(14.83, 0.48);
addShimmerChord(14.85, [261.63, 329.63, 392.0, 493.88, 587.33, 783.99], 2.9, 0.24);

// Normalize gently before FFmpeg mastering
let peak = 0;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
}
const norm = peak > 0 ? 0.85 / peak : 1;

const dataSize = TOTAL_SAMPLES * 4;
const buf = Buffer.alloc(44 + dataSize);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + dataSize, 4);
buf.write("WAVE", 8);
buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SAMPLE_RATE, 24);
buf.writeUInt32LE(SAMPLE_RATE * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(dataSize, 40);

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const l = Math.max(-1, Math.min(1, left[i] * norm));
  const r = Math.max(-1, Math.min(1, right[i] * norm));
  buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}

const rawPath = path.resolve("public/raw-sfx.wav");
const outPath = path.resolve("public/eplug-sfx.wav");
fs.writeFileSync(rawPath, buf);

// Master with FFmpeg: warm low-end punch, crisp top-end, commercial loudness (-14 LUFS)
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-i",
    rawPath,
    "-af",
    "equalizer=f=65:t=q:w=1.0:g=2.5,equalizer=f=9000:t=q:w=1.2:g=2.0,acompressor=threshold=-14dB:ratio=2.5:attack=10:release=100,loudnorm=I=-14:TP=-1.0:LRA=7",
    outPath,
  ],
  { stdio: "inherit" }
);
fs.unlinkSync(rawPath);
console.log(`Mastered ${outPath}`);

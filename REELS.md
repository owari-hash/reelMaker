# Reel specs

A reel is a JSON file in `reels/`. Every file there becomes a composition in
Remotion Studio (folder **Reels**) named after the file. You don't write any
React to make a new reel: pick a theme, list scenes, render.

```bash
npm run studio                          # live preview + editing
npm run preview -- eplug-promo          # 8 stills -> out/preview/eplug-promo/
npm run render -- eplug-promo           # -> out/eplug-promo.mp4
npm run render -- path/to/any-spec.json # render a spec that isn't in reels/
npm run render:all
```

## Briefs: script in, finished reels out (ElevenLabs)

A brief in `briefs/<id>.json` is the fastest way to make reels. One command
generates the voice, times the subtitles to every word, builds one reel per
design and renders everything into its own folder:

```bash
npm run produce -- briefs/partner-invite.json              # everything
npm run produce -- briefs/partner-invite.json --no-render  # voice + captions + specs only
npm run produce -- briefs/partner-invite.json neon         # render one design
npm run voices                                              # list your ElevenLabs voice ids
```

Output, `productions/<id>/`:

```
voice.mp3              the voiceover
captions.srt           subtitles for any editor/platform
captions.json          phrase + per-word timings
<id>-<design>.mp4      one finished reel per design
```

Setup: copy `.env.example` to `.env` and fill in `ELEVENLABS_API_KEY` (and
optionally `ELEVENLABS_VOICE_ID`). The voice is cached by a hash of
script + voice settings, so re-running only re-bills ElevenLabs when you change
the script or voice (or pass `--force-voice`).

```jsonc
{
  "id": "partner-invite",
  "title": "И-плаг хамтын ажиллагаа",
  // Audio tags like [excited] or [short pause] steer the voice and are dropped from captions.
  "script": "[thoughtful] Бид бусад ... урьж байна. [excited] И-плаг! Цэнэглэх ирээдүйг хамтдаа бүтээе!",
  "voice": { "voiceId": "…", "model": "eleven_v4", "stability": 0.32, "similarity": 0.56, "style": 0, "speed": 1 },
  // OR use audio you already made in the ElevenLabs playground (path relative to the brief):
  "audio": "../public/vo-partner-eleven.mp3",
  "brand": { "name": "Eplug", "logo": "eplug-mark.png", "url": "eplug.mn" },
  "music": { "src": "eplug-sfx.wav", "volume": 0.16, "duck": 0.45 },
  "designs": [
    {
      "name": "neon",
      "theme": "electric",
      "scenes": [
        { "type": "hook", "title": "…" },
        // `cue` = the words where this scene should start; it's found in the timed voice.
        { "cue": "Ингэснээр", "type": "phone", "title": "…", "image": "eplug-app.jpg" },
        { "cue": "И-плаг", "type": "cta", "title": "…" }
      ]
    }
  ]
}
```

`"replace": { "И-плаг": "Eplug" }` changes how words are *displayed* in the
subtitles without changing what the voice says.

Instead of `designs` you can give `scenes` once plus `"themes": ["electric", "bold", …]`
to get the same storyboard in several looks.

Word timing comes from ElevenLabs (TTS timestamps, or forced alignment for your
own audio). Without an API key it falls back to an estimate from the pauses in
the audio, which is close but not word-exact.

## Top level

```jsonc
{
  "title": "Eplug promo",
  "theme": "electric",            // electric | bold | clean | midnight | sunset | terminal
  "themeOverrides": { "primary": "#22e58b", "accent": "#b6ff3b" }, // optional colour tweaks
  "brand": { "name": "Eplug", "logo": "eplug-mark.png", "url": "eplug.mn" },
  "music": { "src": "eplug-sfx.wav", "volume": 0.3, "duck": 0.4 }, // looped, ducked under voice
  "voiceover": { "src": "vo-partnership.mp3" },  // optional single VO for the whole reel
  "captions": [{ "start": 0.2, "end": 3.1, "text": "..." }],     // optional explicit captions
  "captionStyle": "pop",          // pop (TikTok word-by-word) | bar | none
  "progress": true,               // stories-style segment bar at the top
  "brandBar": false,              // logo bar on every frame; off by default (brand lives on the cta)
  "scenes": [ ... ]
}
```

All file paths are relative to `public/`.

## Themes

Each theme changes typography, layout, background, highlight style, word motion
and the transitions it cycles through, not just colours.

| theme      | look |
|------------|------|
| `electric` | near-black + neon green, heavy Montserrat caps, glowing aurora and speed-grid floor |
| `bold`     | poster style: condensed Oswald caps, sliding colour bands, lime highlight boxes, hard wipes |
| `clean`    | light, Apple-ish: Inter, soft paper background, underline highlights, gentle rises |
| `midnight` | violet/cyan gradient mesh, stars, Rubik, gradient-filled accent words, 3D flips |
| `sunset`   | orange-to-magenta gradient, retro striped sun, yellow highlight boxes, whip pans |
| `terminal` | black + phosphor green mono, scanlines, binary rain, typewriter text — for dev/API reels |

## Scenes

Common fields on every scene:

| field | meaning |
|-------|---------|
| `duration` | seconds. Omit to fit the voiceover automatically (or 3.5s) |
| `start` | pin the scene to a time (s) in a single long `voiceover`; the previous scene stretches to meet it. See `reels/partner-*.json` |
| `transition` | into this scene: `auto` (theme picks), `none`, `fade`, `slide-up`, `slide-left`, `slide-right`, `wipe`, `push`, `zoom`, `whip`, `flip`, `iris`, `clock`, `burst` (colour disk + bolt icon) |
| `voiceover` | audio file played from scene start |
| `voiceoverDelay` | seconds before the VO starts (default 0.15) |
| `caption` | caption text, timed across this scene's voiceover |
| `backdrop` | image/video shown blurred behind the scene |

Text markup in titles: `*word*` = accent highlight, `\n` = line break. Headline
sizes are computed automatically so long words never overflow.

| type | fields |
|------|--------|
| `connect` | `title`, `center?` (icon), `nodes?: [{icon, label?}]` — partners wiring into a hub, pulses on the links |
| `icon` | `title`, `icon`, `orbit?: icon[]` — big hero icon with orbiting icons |
| `map` | `title`, `badge?` — city map, station pins pop, route draws to the nearest one |
| `charge` | `title`, `percent?` — EV drives in, plugs in, battery fills |
| `lottie` | `title`, `src` (JSON in `public/lottie/`), `scale?`, `speed?`, `loop?` — a LottieFiles animation as the visual. Credits in `public/lottie/CREDITS.md` |
| `pillars` | `title`, `items: [{icon, text, cue?}]` (2–4) — big tiles land one by one; `cue` = the words each lands on |
| `drive` | `title`, `badge?` — a charged car cruising past chargers on an open road |
| `hook` | `title`, `kicker?`, `subtitle?` — giant opening line |
| `statement` | `title`, `kicker?`, `body?`, `icon?` |
| `stat` | `value`, `label`, `suffix?`, `prefix?`, `from?`, `decimals?`, `variant?` (`ring`/`bar`/`plain`), `max?`, `chips?`, `kicker?` |
| `steps` | `title`, `steps: [{title, text?, icon?}]` (2–4), `kicker?` |
| `features` | `title`, `items: [{title, text?, icon?}]` (4 short items become a 2×2 grid), `kicker?` |
| `phone` | `title`, `image`, `callouts?: [{text, x, y, icon?}]` (x/y 0..1 on the screen), `kicker?` — device mockup; prefer the illustrated scenes above |
| `media` | `src` (image or mp4), `title?`, `kicker?` — full-bleed footage |
| `code` | `title`, `code`, `label?`, `badges?: [{label, value}]`, `kicker?` |
| `compare` | `before: {label, items[]}`, `after: {label, items[]}`, `title?`, `kicker?` |
| `quote` | `quote`, `author?`, `role?` |
| `cta` | `title`, `button?`, `url?`, `subtitle?`, `kicker?` |

Icons: `bolt pin plug wallet qr clock shield api check arrow phone map star leaf
battery car code webhook chart globe user card spark x`.

## Tips for a good reel

- 4–6 scenes, 12–25 seconds. Close with a `cta`; that's the only place the brand needs to appear.
- The subtitles already say the full sentence. On-screen titles should be 1–3 words
  with one `*highlight*`, and let an illustrated scene (`connect`, `icon`, `map`,
  `charge`) show the idea.
- Voiceover per scene (`vo-1.mp3`…) gives the tightest sync: scenes stretch to fit.
- Same content, different `theme` = a completely different-looking reel.

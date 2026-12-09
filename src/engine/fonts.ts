import { continueRender, delayRender, staticFile } from "remotion";

/** Bundled OFL fonts in public/fonts. All cover Mongolian Cyrillic (Ө, Ү). */
const FONT_FILES: { family: string; file: string; weight: string }[] = [
  { family: "Montserrat", file: "fonts/Montserrat.ttf", weight: "100 900" },
  { family: "Oswald", file: "fonts/Oswald.ttf", weight: "200 700" },
  { family: "Rubik", file: "fonts/Rubik.ttf", weight: "300 900" },
  { family: "Inter", file: "fonts/Inter.ttf", weight: "100 900" },
  { family: "Lora", file: "fonts/Lora.ttf", weight: "400 700" },
  { family: "JetBrains Mono", file: "fonts/JetBrainsMono.ttf", weight: "100 800" },
];

let loaded = false;

export const loadReelFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("Loading reel fonts");
  Promise.all(
    FONT_FILES.map(async ({ family, file, weight }) => {
      const face = new FontFace(family, `url(${staticFile(file)}) format("truetype")`, {
        weight,
      });
      await face.load();
      document.fonts.add(face);
    })
  )
    .catch((err) => console.error("Font load failed", err))
    .finally(() => continueRender(handle));
};

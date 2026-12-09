import React from "react";
import type { IconName } from "./types";

/** 24x24 stroke icons. `fill: true` entries are drawn filled instead. */
const PATHS: Record<IconName, { d: string[]; fill?: boolean }> = {
  bolt: { d: ["M13 2 4.5 13.5h7L10.5 22l9-11.5h-7L13 2Z"], fill: true },
  pin: {
    d: ["M12 21.5s-7-6.6-7-12a7 7 0 0 1 14 0c0 5.4-7 12-7 12Z", "M12 12.2a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4Z"],
  },
  plug: { d: ["M9 2v5M15 2v5", "M6 7h12v4a6 6 0 0 1-6 6 6 6 0 0 1-6-6V7Z", "M12 17v5"] },
  wallet: {
    d: ["M3 7.5A2.5 2.5 0 0 1 5.5 5H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 16.5v-9Z", "M16 12h5v4h-5a2 2 0 0 1 0-4Z"],
  },
  qr: {
    d: ["M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z", "M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"],
  },
  clock: { d: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "M12 6.5V12l3.5 2.2"] },
  shield: { d: ["M12 2.5 4 5.5v6c0 5 3.4 9 8 10.5 4.6-1.5 8-5.5 8-10.5v-6l-8-3Z", "m8.5 12 2.5 2.5 4.5-5"] },
  api: { d: ["m8 8-4 4 4 4M16 8l4 4-4 4", "M13.5 5 10.5 19"] },
  check: { d: ["M4.5 12.5 9.5 17.5 19.5 6.5"] },
  arrow: { d: ["M4 12h15M13 6l6 6-6 6"] },
  phone: { d: ["M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z", "M11 18.5h2"] },
  map: { d: ["M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4Z", "M9 4v13.5M15 6.5V20"] },
  star: { d: ["m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9L12 2.8Z"], fill: true },
  leaf: { d: ["M5 19C5 10 10 4.5 20 4c-.5 10-6 15-15 15Z", "M5 19c3-4 6-6.5 9.5-8.5"] },
  battery: { d: ["M3 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z", "M22 10.5v3", "m11.5 8-2.5 4h4l-2.5 4"] },
  car: {
    d: ["M5 16.5h14M5 16.5v2.5M19 16.5v2.5", "M3.5 16.5V12l2.3-5.2A2 2 0 0 1 7.6 5.6h8.8a2 2 0 0 1 1.8 1.2l2.3 5.2v4.5", "M3.5 12h17", "M7.5 14.3h.01M16.5 14.3h.01"],
  },
  code: { d: ["M4 5h16v14H4z", "m8 10 2 2-2 2M12.5 14H16"] },
  webhook: {
    d: ["M9 15.5a3.5 3.5 0 1 1-2-6.4", "M12 7.5a3.5 3.5 0 1 1 5.4 2.9L15 15", "M15.5 17.5a3.5 3.5 0 1 1 .5-7h-6.5"],
  },
  chart: { d: ["M4 20V10M10 20V4M16 20v-7M22 20H2"] },
  globe: { d: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "M2 12h20", "M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z"] },
  user: { d: ["M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z", "M3.5 21.5a8.5 8.5 0 0 1 17 0"] },
  card: { d: ["M2.5 6a2 2 0 0 1 2-2h15a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2V6Z", "M2.5 9.5h19M6 15.5h4"] },
  spark: { d: ["M12 2.5 13.8 10.2 21.5 12l-7.7 1.8L12 21.5l-1.8-7.7L2.5 12l7.7-1.8L12 2.5Z"], fill: true },
  mail: { d: ["M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11Z", "m3.5 6.5 8.5 6.5 8.5-6.5"] },
  x: { d: ["M6 6l12 12M18 6 6 18"] },
};

export const Glyph: React.FC<{
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}> = ({ name, size = 48, color = "currentColor", strokeWidth = 2.2 }) => {
  const def = PATHS[name] ?? PATHS.spark;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ display: "block" }}>
      {def.d.map((d, i) =>
        def.fill ? (
          <path key={i} d={d} fill={color} />
        ) : (
          <path
            key={i}
            d={d}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )
      )}
    </svg>
  );
};

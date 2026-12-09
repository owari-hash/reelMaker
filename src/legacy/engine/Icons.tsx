import React from "react";
import { EPLUG_THEME } from "./theme";

export const BoltSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = EPLUG_THEME.emeraldBright,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M13 2L4.5 13.5H11.5L10.5 22L19.5 10.5H12.5L13 2Z"
      fill={color}
    />
  </svg>
);

export const PinSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = EPLUG_THEME.emeraldBright,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z"
      fill={color}
    />
  </svg>
);

export const CodeNodesSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = EPLUG_THEME.emeraldBright,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M8 9L4 12L8 15M16 9L20 12L16 15M13.5 6L10.5 18"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const NetworkSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = EPLUG_THEME.emeraldBright,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="5" r="2.5" stroke={color} strokeWidth={2} />
    <circle cx="5" cy="18" r="2.5" stroke={color} strokeWidth={2} />
    <circle cx="19" cy="18" r="2.5" stroke={color} strokeWidth={2} />
    <path
      d="M10.8 7.2L6.2 15.8M13.2 7.2L17.8 15.8M7.5 18H16.5"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </svg>
);

export const BuildingSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = EPLUG_THEME.emeraldBright,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect
      x="4"
      y="3"
      width="16"
      height="18"
      rx="2"
      stroke={color}
      strokeWidth={2}
    />
    <path
      d="M9 8H10M14 8H15M9 12H10M14 12H15M10 21V16H14V21"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </svg>
);

export const ArrowRightSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 32,
  color = EPLUG_THEME.bgDeep,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M5 12H19M19 12L13 6M19 12L13 18"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

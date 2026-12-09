import React, { createContext, useContext } from "react";
import type { Theme } from "./themes";
import type { ReelSpec } from "./types";

interface ReelContextValue {
  theme: Theme;
  spec: ReelSpec;
  /** Captions occupy the lower band; without them scenes can use it. */
  hasCaptions: boolean;
}

const ReelContext = createContext<ReelContextValue | null>(null);

export const ReelProvider: React.FC<{
  value: ReelContextValue;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <ReelContext.Provider value={value}>{children}</ReelContext.Provider>
);

export const useReel = (): ReelContextValue => {
  const ctx = useContext(ReelContext);
  if (!ctx) throw new Error("useReel must be used inside <ReelProvider>");
  return ctx;
};

export const useTheme = (): Theme => useReel().theme;

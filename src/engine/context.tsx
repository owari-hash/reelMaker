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

/** Which scene is rendering, for layouts that number their scenes (01 / 05). */
const SceneInfoContext = createContext<{ index: number; total: number }>({ index: 0, total: 1 });

export const SceneInfoProvider: React.FC<{ index: number; total: number; children: React.ReactNode }> = ({
  index,
  total,
  children,
}) => <SceneInfoContext.Provider value={{ index, total }}>{children}</SceneInfoContext.Provider>;

export const useSceneInfo = () => useContext(SceneInfoContext);

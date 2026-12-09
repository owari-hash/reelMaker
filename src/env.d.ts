/** webpack's require.context, used by Root.tsx to auto-register reels/*.json. */
interface WebpackContext {
  keys(): string[];
  (id: string): unknown;
}

declare namespace NodeJS {
  interface Require {
    context(directory: string, useSubdirectories: boolean, regExp: RegExp): WebpackContext;
  }
}

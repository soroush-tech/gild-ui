// The declaration of the seam that reads the window's size: its web file and its `.native` file are
// both annotated with these types.

/** The size of the window: pixels on the web, points on a phone. */
export interface WindowSize {
  width: number
  height: number
}

/** The size of the window, followed as it changes; `0` by `0` on a server, which has none. */
export type UseWindowSize = () => WindowSize

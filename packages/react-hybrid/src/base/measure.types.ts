// The declaration of the seam that measures an element in the window: its web file and its `.native` file
// are both annotated with these types.

/** An element measured in the window. */
export interface WindowMeasure {
  /** Its top, from the window's top edge: pixels on the web, points on a phone. */
  top: number
  /** Its left, from the window's left edge. */
  left: number
  /** Its width. */
  width: number
  /** Its height. */
  height: number
  /** The width of its content: the web's scroll width, more than its own where it cuts or scrolls; its own on a phone. */
  contentWidth: number
  /** The height of its content: the web's scroll height; its own on a phone. */
  contentHeight: number
  /** Whether it lays out right to left: its nearest `dir` on the web, the app's direction on a phone. */
  isRtl: boolean
}

/**
 * Measures an element (what a `ref` of a base element holds) in the window and calls `callback` with it:
 * at once on the web (`getBoundingClientRect`); when the platform answers on a phone (`measureInWindow`).
 * An element that is not there (`null`) is not measured.
 */
export type MeasureInWindow = (node: unknown, callback: (measure: WindowMeasure) => void) => void

/**
 * Calls `onScroll` while `isEnabled`, the latest one given, when the page scrolls under an element: a
 * scroll of the window or of any element on the web; nothing on a phone, whose screen does not move
 * under a view that floats.
 */
export type UsePageScroll = (isEnabled: boolean, onScroll: () => void) => void

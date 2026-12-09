/** A rect in the window: from its top and its left, and its size. */
export interface Rect {
  top: number
  left: number
  width: number
  height: number
}

/** A size. */
export interface Size {
  width: number
  height: number
}

/**
 * One overlay test, both platforms: what a test of an overlay does and reads through this. `overlay.ts`
 * is the web's, `overlay.native.ts` the phone's.
 */
export interface OverlayTest {
  /** An anchor to give `anchorEl`, at `rect` in the window: an element of the page, a view a phone measures there. */
  anchorAt(rect: Rect): unknown
  /** The element of this test id sits at `rect` in the window: its `getBoundingClientRect`, the view its ref is given. */
  placeHost(testId: string, rect: Rect): void
  /**
   * The surface of this test id is `surface` big, in a layer at `layer` in the window: the window itself
   * on the web (at 0, 0, resized to it), the measured layer around the surface on a phone.
   */
  layOut(testId: string, sizes: { surface: Size; layer: Rect }): void
  /** Where the surface of this test id was placed: written on the element on the web, styled on a phone. */
  placedAt(testId: string): { top?: number; left?: number; transformOrigin?: string }
  /** Escape: the key on the web; on a phone the back button (the platform modal's request to close while one is shown). */
  escape(): void
  /** The screen reader's escape on the element of this test id: a phone's alone. */
  accessibilityEscape(testId: string): void
  /** Lays the page (the web) or the app (a phone) out from right to left. */
  setRtl(): void
  /** Lays the page (the web) or the app (a phone) out from left to right again. */
  setLtr(): void
  /** A pointer comes to rest on the element: the mouse on the web, a phone's pointer device (`onHoverIn`). */
  hover(testId: string): void
  /** The pointer leaves the element. */
  unhover(testId: string): void
  /** A finger holds the element: a touch starts on the web; a phone's long press, once its delay has passed. */
  hold(testId: string): void
  /** The finger that held the element lifts: the touch ends on the web, the press out on a phone. */
  holdEnd(testId: string): void
  /** A press of the backdrop of the modal opened last: the element hidden from the screen reader first in its root. */
  pressBackdrop(): void
  /** A press of the page outside every overlay: a `pointerdown` on the body on the web; none on a phone. */
  pressOutside(): void
  /**
   * The surface placed around the element of this test id (a submenu's, which has no test id of its own)
   * is `surface` big, in a layer at `layer`: on the web the nearest element around it that was placed; on
   * a phone the surface placed last.
   */
  layOutAround(testId: string, sizes: { surface: Size; layer: Rect }): void
  /** Where the surface placed around the element of this test id was placed, as `placedAt` tells. */
  placedAround(testId: string): { top?: number; left?: number }
  /** Asks for the element's context menu at a point of the window: a right click there on the web, a long press there on a phone. */
  contextPress(testId: string, point: { top: number; left: number }): void
}

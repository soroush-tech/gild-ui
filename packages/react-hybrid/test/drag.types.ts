/** A point on an element, from its left and top edges. */
export interface Point {
  x: number
  y: number
}

/**
 * A press and a drag on an element of a test id, through `useDrag`: the pointer of the web, a phone's
 * finger. `drag.ts` is the web's, `drag.native.ts` the phone's; the native run picks the second.
 */
export interface DragTest {
  /**
   * The element is laid out at this size: its box on the web, `onLayout` on a phone; `isRtl` lays the
   * view a phone tells its direction by at the far side (the web reads `dir`, as `Direction` sets it).
   */
  layout(
    testId: string,
    size: { width: number; height: number },
    options?: { isRtl?: boolean }
  ): void
  /** A press goes down at `point`: the primary button (or `button`) of the pointer `pointerId` on the web, a finger on a phone. */
  down(testId: string, point: Point, options?: { button?: number; pointerId?: number }): void
  /** The held press moves to `point`; `isButtonUp` is a move with the button up, on the web. */
  move(testId: string, point: Point, options?: { pointerId?: number; isButtonUp?: boolean }): void
  /** The press ends: `up` (released), `cancel` (the platform took it) or, on the web, `lost` (its capture). */
  up(testId: string, options?: { pointerId?: number; how?: 'up' | 'cancel' | 'lost' }): void
  /** Whether another element, a scroll, may take the press over: never on the web, whose pointer is captured. */
  yields(testId: string): boolean
}

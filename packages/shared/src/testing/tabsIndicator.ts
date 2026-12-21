import { expect } from 'vitest'

/** The start and the end edge of a box: along a row `left` and `right`, down a column `top` and `bottom`. */
export type IndicatorEdges = readonly [start: 'left' | 'top', end: 'right' | 'bottom']

/**
 * What the real-browser tests of `Tabs` on each platform check of the indicator's move, begun from
 * the tab `from` toward the tab `to`: it is one transition, of `transform`; paused halfway through,
 * both its edges `[a, b]` are as far along their way, as when its start and its length moved; at its
 * end it covers `to`.
 */
export function expectIndicatorMove(
  indicator: () => HTMLElement,
  from: DOMRect,
  to: DOMRect,
  [a, b]: IndicatorEdges
): void {
  const moves = indicator().getAnimations()
  expect(moves.map((move) => (move as CSSTransition).transitionProperty)).toEqual(['transform'])
  const [move] = moves
  move.pause()
  move.currentTime = 75
  const line = indicator().getBoundingClientRect()
  const along = (edge: IndicatorEdges[number]) =>
    (line[edge] - from[edge]) / (to[edge] - from[edge])
  expect(along(a)).toBeGreaterThan(0.1)
  expect(along(a)).toBeLessThan(0.9)
  expect(Math.abs(along(a) - along(b))).toBeLessThan(0.01)
  move.finish()
  const end = indicator().getBoundingClientRect()
  expect(Math.abs(end[a] - to[a])).toBeLessThanOrEqual(1)
  expect(Math.abs(end[b] - to[b])).toBeLessThanOrEqual(1)
}

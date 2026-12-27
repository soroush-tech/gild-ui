import { expect, vi } from 'vitest'

/** The axis of a grid whose track moves: a row of columns, or a column of rows. */
export type TrackProperty = 'grid-template-columns' | 'grid-template-rows'

/**
 * What the real-browser tests of a size that pushes content (a push `Sidebar`'s rail, a `Collapse`)
 * check of its move on each platform: once it has begun, every transition running in the document
 * moves the grid track `property` - never a width, a height or a margin. Each is paused `at`
 * milliseconds in, and the progress of the first, eased, is returned, between its start and its end,
 * for the test to read the geometry midway.
 */
export async function pauseTrackMove(property: TrackProperty, at: number): Promise<number> {
  await vi.waitFor(() => expect(document.getAnimations().length).toBeGreaterThan(0))
  const moves = document.getAnimations()
  expect(moves.map((move) => (move as CSSTransition).transitionProperty)).toEqual([property])
  for (const move of moves) {
    move.pause()
    move.currentTime = at
  }
  const progress = moves[0].effect!.getComputedTiming().progress!
  expect(progress).toBeGreaterThan(0)
  expect(progress).toBeLessThan(1)
  return progress
}

/** Ends every transition running in the document, so a test reads where the move ends. */
export function finishMoves(): void {
  for (const move of document.getAnimations()) move.finish()
}

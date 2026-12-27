import { afterEach, describe, expect, it } from 'vitest'
import { finishMoves, pauseTrackMove } from './gridTrack'

// jsdom runs no animation: the document's are stand-ins, a transition of a grid track.
const track = (transitionProperty: string) => {
  const move = {
    transitionProperty,
    currentTime: 0,
    isPaused: false,
    isFinished: false,
    pause: () => {
      move.isPaused = true
    },
    finish: () => {
      move.isFinished = true
    },
    effect: { getComputedTiming: () => ({ progress: move.currentTime / 1000 }) },
  }
  return move
}
const running = (moves: unknown[]) => {
  Object.defineProperty(document, 'getAnimations', { configurable: true, value: () => moves })
}

afterEach(() => {
  Reflect.deleteProperty(document, 'getAnimations')
})

describe('the move of a grid track', () => {
  it('pauses each transition of the track where it is asked, and gives its progress', async () => {
    const move = track('grid-template-rows')
    running([move])
    await expect(pauseTrackMove('grid-template-rows', 400)).resolves.toBe(0.4)
    expect(move).toMatchObject({ isPaused: true, currentTime: 400 })
    finishMoves()
    expect(move.isFinished).toBe(true)
  })

  it('fails a move of anything but the track', async () => {
    running([track('width')])
    await expect(pauseTrackMove('grid-template-columns', 400)).rejects.toThrow()
  })
})

import { describe, it } from 'vitest'
import { expectIndicatorMove } from './tabsIndicator'

// A line from 0-10 to 100-130, moved by a transform: halfway, at 75ms, it is at 50-70.
const box = (left: number, right: number) => ({ left, right }) as DOMRect

describe('expectIndicatorMove', () => {
  it('passes a line moved by one transition of its transform, both edges as far along at its middle', () => {
    let isFinished = false
    const move = {
      transitionProperty: 'transform',
      currentTime: 0,
      pause: () => {},
      finish: () => {
        isFinished = true
      },
    }
    const line = {
      getAnimations: () => [move],
      getBoundingClientRect: () => {
        if (isFinished) return box(100, 130)
        return move.currentTime === 75 ? box(50, 70) : box(0, 10)
      },
    } as unknown as HTMLElement
    expectIndicatorMove(() => line, box(0, 10), box(100, 130), ['left', 'right'])
  })
})

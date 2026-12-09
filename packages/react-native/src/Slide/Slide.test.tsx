import { mountTransition, transitionCases, view } from '../transition/describeTransition'
import { painted } from '../../vitest.react-native'
import { Slide } from '.'

describe('Slide (a transition of a phone)', () => {
  // The stand-in window is 400 wide and 800 tall.
  transitionCases(Slide, {
    out: { transform: [{ translateY: 800 }] },
    shown: { transform: [{ translateY: 0 }] },
  })
})

describe('Slide', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it.each([
    ['down', { translateY: 800 }, { translateY: 0 }],
    ['up', { translateY: -800 }, { translateY: 0 }],
    ['right', { translateX: 400 }, { translateX: 0 }],
    ['left', { translateX: -400 }, { translateX: 0 }],
  ] as const)('leaves the window by its %s edge, a window away', (direction, out, shown) => {
    const { rerender } = mountTransition(
      <Slide direction={direction}>
        <span>Hello</span>
      </Slide>
    )
    expect(painted(view()).transform).toEqual([out])
    rerender(
      <Slide direction={direction} isShown>
        <span>Hello</span>
      </Slide>
    )
    expect(painted(view()).transform).toEqual([shown])
  })
})

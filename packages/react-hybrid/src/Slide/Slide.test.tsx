import { resetForTests } from 'umber-style/testing'
import { darkTheme } from '@gild-ui/core/theme'
import type { SlideDirection } from '@gild-ui/shared/props/Slide'
import { animated } from '../../test/animated'
import { platform } from '../../test/platform'
import { mountTransition, transitionCases } from '../../test/transition'
import { Direction } from '../Direction'
import { configure, rtl } from '../engine'
import { View } from '../View'
import { Slide } from '.'

/** A move along `axis` by `distance`, as each platform draws it. */
const moved = (axis: 'translateX' | 'translateY', distance: number) =>
  platform.select<unknown>({
    web: distance === 0 ? 'none' : `${axis}(${distance}px)`,
    native: [{ [axis]: distance }],
  })

describe('Slide', () => {
  // The window of each run: jsdom's, and the phone's stand-in's.
  const height = platform.select({ web: 768, native: 800 })
  transitionCases(Slide, {
    out: { transform: moved('translateY', height) },
    shown: { transform: moved('translateY', 0) },
  })

  describe('out of the window', () => {
    afterEach(() => platform.resizeWindow())

    it.each<[SlideDirection, 'translateX' | 'translateY', number]>([
      ['down', 'translateY', 300],
      ['up', 'translateY', -300],
      ['right', 'translateX', 500],
      ['left', 'translateX', -500],
    ])('toward %s, a whole window away along its axis', (direction, axis, distance) => {
      platform.resizeWindow({ width: 500, height: 300 })
      mountTransition(
        <Slide direction={direction}>
          <View data-testid="child" />
        </Slide>
      )
      expect(platform.mover('child').painted.transform).toEqual(moved(axis, distance))
    })

    it('follows the window as it changes size', () => {
      mountTransition(
        <Slide direction="left">
          <View data-testid="child" />
        </Slide>
      )
      platform.resizeWindow({ width: 640, height: 480 })
      expect(platform.mover('child').painted.transform).toEqual(moved('translateX', -640))
      platform.resizeWindow({ width: 640, height: 480 })
      expect(platform.mover('child').painted.transform).toEqual(moved('translateX', -640))
    })
  })

  it('leaves by the other edge right to left, where the `rtl()` plugin mirrors it', () => {
    vi.useFakeTimers()
    resetForTests()
    configure({ serverTheme: darkTheme, plugins: [rtl()], animated })
    try {
      mountTransition(
        <Direction dir="rtl">
          <Slide direction="left">
            <View data-testid="child" />
          </Slide>
        </Direction>
      )
      const width = platform.select({ web: 1024, native: 400 })
      expect(platform.mover('child').painted.transform).toEqual(moved('translateX', width))
    } finally {
      vi.useRealTimers()
    }
  })
})

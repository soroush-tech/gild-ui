import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme } from '@gild-ui/core/theme'
import type { SlideDirection } from '@gild-ui/shared/props/Slide'
import { animated } from '#root/test/animated'
import { platform } from '#root/test/platform'
import { written } from '#root/test/written'
import { mountTransition, transitionCases } from '#root/test/transition'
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

/** What the web's engine has written; a phone writes no rule. */
const writtenOnWeb = () =>
  platform.select({ web: written, native: () => ({ rules: 0, elements: 0 }) })()

/** The classes of the element of a test id on the web; a phone has none. */
const classesOf = (testId: string) =>
  platform.select({
    web: () => (platform.mover(testId).node as Element).className,
    native: () => '',
  })()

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

  it('follows the window through a CSS variable on the web, writing no rule as it changes size', () => {
    try {
      mountTransition(
        <Slide direction="right">
          <View data-testid="child" />
        </Slide>
      )
      const before = writtenOnWeb()
      const classes = classesOf('child')
      for (let step = 1; step <= 20; step += 1)
        platform.resizeWindow({ width: 600 + step * 10, height: 480 })
      expect(writtenOnWeb()).toEqual(before)
      expect(classesOf('child')).toBe(classes)
      expect(platform.mover('child').painted.transform).toEqual(moved('translateX', 800))
    } finally {
      platform.resizeWindow()
    }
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

import { act, render } from '@testing-library/react'
import { AccessibilityInfo, I18nManager } from 'react-native'
import { keyframes } from '@umber-style/core'
import { darkTheme } from '@gild-ui/core/theme'
import {
  skeletonMirroredSweepSteps,
  skeletonPulse,
  skeletonSweepSteps,
} from '@gild-ui/shared/styles/Skeleton'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { configureWithAnimation } from '../testing/animation'
import { hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { Skeleton } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

const sheet = StyleSheet.create({ own: { opacity: 0.5 } })

describe('Skeleton', () => {
  beforeEach(() => {
    // Without the motion driver the binding says once that the moves are dropped.
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => vi.restoreAllMocks())

  it("is a view filled with the theme's skeleton.base, with the radius of a text", () => {
    renderThemed(<Skeleton data-testid="skeleton" />)
    expect(document.querySelector('[data-host="View"]')).not.toBeNull()
    const style = painted('skeleton')
    expect(style).toMatchObject({ overflow: 'hidden', borderRadius: 4 })
    expect(style.backgroundColor).toBe(darkTheme.skeleton.base)
    expect(style).not.toHaveProperty('width')
  })

  it('takes the radius of its shape, and a radius of the theme', () => {
    renderThemed(
      <>
        <Skeleton data-testid="circle" variant="circular" borderRadius="lg" />
        <Skeleton data-testid="rectangle" variant="rectangular" />
        <Skeleton data-testid="rounded" variant="rectangular" borderRadius="md" />
      </>
    )
    expect(painted('circle').borderRadius).toBe('50%')
    expect(painted('rectangle').borderRadius).toBe(0)
    expect(painted('rounded').borderRadius).toBe(8)
  })

  it('takes the size given, and keeps its own props from the view', () => {
    renderThemed(
      <Skeleton data-testid="skeleton" variant="rectangular" width={120} height={40} m={1} />
    )
    expect(painted('skeleton')).toMatchObject({ width: 120, height: 40, margin: 8 })
    const props = hostProps('skeleton')
    for (const name of ['variant', 'animation', 'hasChildren'])
      expect(props).not.toHaveProperty(name)
  })

  it('is one invisible line high when it is an empty text', () => {
    renderThemed(<Skeleton data-testid="skeleton" />)
    const [line] = hostsOf('Text')
    expect(line.children).toBe(String.fromCharCode(0xa0))
    expect(painted(line).opacity).toBe(0)
    renderThemed(<Skeleton variant="circular" />)
    renderThemed(<Skeleton height={10} />)
    expect(hostsOf('Text')).toHaveLength(1)
  })

  it('draws its content invisible, and takes its width', () => {
    renderThemed(
      <>
        <Skeleton data-testid="text" slotProps={{ content: { 'data-testid': 'content' } }}>
          Title
        </Skeleton>
        <Skeleton data-testid="block" width={50}>
          <Skeleton data-testid="inner" />
        </Skeleton>
      </>
    )
    expect(painted('text').alignSelf).toBe('flex-start')
    const content = hostProps('content')
    expect(content.children).toBe('Title')
    expect(painted(content).opacity).toBe(0)
    expect(document.querySelector('[data-testid="content"]')?.getAttribute('data-host')).toBe(
      'Text'
    )
    expect(painted('block')).toMatchObject({ width: 50 })
    expect(painted('block')).not.toHaveProperty('alignSelf')
  })

  it('takes a style', () => {
    renderThemed(<Skeleton data-testid="skeleton" style={sheet.own} />)
    expect(painted('skeleton').opacity).toBe(0.5)
  })

  describe('with the motion driver', () => {
    beforeEach(configureWithAnimation)
    afterEach(() => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(false)
    })

    // A motion key named in an object style: the binding draws an animated view from the first render,
    // so the pulse, a style of the props, mounts nothing again (its late-motion warning).
    it('names a motion key in an object style, whatever its animation', () => {
      renderThemed(<Skeleton data-testid="still" animation={false} />)
      expect(painted('still')).toMatchObject({ transition: 'none 0ms ease' })
    })

    it('pulses by default, and stands still without an animation', () => {
      renderThemed(
        <>
          <Skeleton data-testid="pulse" />
          <Skeleton data-testid="still" animation={false} />
        </>
      )
      expect(painted('pulse')).toMatchObject({
        animationName: expect.stringMatching(/^keyframes-\w+$/),
        animationDuration: 2000,
        animationTimingFunction: 'ease-in-out',
        animationIterationCount: 'infinite',
      })
      expect(painted('still')).not.toHaveProperty('animationName')
    })

    it('sweeps a band of the highlight across for a wave, clear at its edges as the gradient is', () => {
      renderThemed(<Skeleton data-testid="wave" animation="wave" />)
      expect(painted('wave')).not.toHaveProperty('animation')
      const band = hostsOf('View').find((host) => painted(host).width === '50%')
      expect(painted(band!)).toMatchObject({ position: 'absolute', flexDirection: 'row' })
      const slices = hostsOf('View').filter((host) => painted(host).flex === 1)
      // Each slice as opaque as the gradient is on average over it: rising to the middle, and back.
      const strengths = slices.map((slice) => painted(slice).opacity as number)
      expect(strengths).toHaveLength(12)
      for (const [index, strength] of strengths.entries())
        expect(strength).toBeCloseTo(strengths[strengths.length - 1 - index])
      expect(strengths.slice(0, 6)).toEqual(strengths.slice(0, 6).toSorted((a, b) => a - b))
      expect(strengths[0]).toBeCloseTo(1 / 12)
      expect(strengths[5]).toBeCloseTo(11 / 12)
      for (const slice of slices) {
        expect(painted(slice).backgroundColor).toBe(darkTheme.skeleton.highlight)
        expect(slice).not.toHaveProperty('strength')
      }
      expect(painted(band!)).toMatchObject({
        animationDuration: 1600,
        animationTimingFunction: 'linear',
        animationIterationCount: 'infinite',
      })
    })

    it('moves the band, set at the left, by a transform alone, and the pulse by the opacity', () => {
      renderThemed(
        <>
          <Skeleton data-testid="pulse" />
          <Skeleton animation="wave" />
        </>
      )
      const band = hostsOf('View').find((host) => painted(host).width === '50%')
      expect(painted(band!)).toMatchObject({
        left: 0,
        animationName: keyframes(skeletonSweepSteps),
      })
      expect(painted('pulse').animationName).toBe(skeletonPulse.animationName)
    })

    it('sweeps from the right where the app lays a `left` out from the right, as before', () => {
      // A right-to-left app swaps left and right: the band's `left` is laid out from the right, as the
      // `left` it once animated was, and its steps run to the left.
      vi.spyOn(I18nManager, 'getConstants').mockReturnValue({
        isRTL: true,
        doLeftAndRightSwapInRTL: true,
      })
      renderThemed(<Skeleton animation="wave" />)
      const mirrored = hostsOf('View').find((host) => painted(host).width === '50%')
      expect(painted(mirrored!)).toMatchObject({
        left: 0,
        animationName: keyframes(skeletonMirroredSweepSteps),
      })
    })

    it('sweeps from the left in a right-to-left app that does not swap left and right', () => {
      vi.spyOn(I18nManager, 'getConstants').mockReturnValue({
        isRTL: true,
        doLeftAndRightSwapInRTL: false,
      })
      renderThemed(<Skeleton animation="wave" />)
      const band = hostsOf('View').find((host) => painted(host).width === '50%')
      expect(painted(band!).animationName).toBe(keyframes(skeletonSweepSteps))
    })

    it('stands still when the system asks for less motion', async () => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(true)
      renderThemed(<Skeleton data-testid="pulse" />)
      await act(async () => {})
      expect(painted('pulse').animation ?? 'none').toBe('none')
    })
  })
})

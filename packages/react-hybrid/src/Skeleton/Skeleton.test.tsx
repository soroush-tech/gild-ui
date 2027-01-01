import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme } from '@gild-ui/core/theme'
import {
  skeletonMirroredSweepSteps,
  skeletonSweepSteps,
  skeletonWaveSlices,
} from '@gild-ui/shared/styles/Skeleton'
import { hostsOf, painted } from '#react-native-stand-in'
import { animationOf } from '#root/test/animation'
import { overlay } from '#root/test/overlay'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '..'
import { animated } from '../animated'
import { configure } from '../engine'
import { keyframes } from '../engine/styleEngine'
import { skeletonWaveStyles } from './Skeleton.styles'
import { Skeleton } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.2 } })

const exists = (testId: string) => {
  try {
    platform.hostName(testId)
    return true
  } catch {
    return false
  }
}

describe('Skeleton', () => {
  beforeEach(() => {
    // Without the motion driver a phone's binding says once that the moves are dropped.
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("is a block filled with the theme's skeleton.base: a `span` on the web, a view on a phone", () => {
    renderThemed(<Skeleton data-testid="skeleton" />)
    expect(platform.hostName('skeleton')).toBe(platform.select({ web: 'span', native: 'View' }))
    expect(platform.painted('skeleton')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { display: 'block' },
        native: { overflow: 'hidden', backgroundColor: darkTheme.skeleton.base.toLowerCase() },
      })
    )
  })

  it('takes the radius of its shape, or of `borderRadius`; a circle stays a circle', () => {
    renderThemed(
      <>
        <Skeleton data-testid="text" />
        <Skeleton data-testid="rectangular" variant="rectangular" />
        <Skeleton data-testid="rounded" variant="rectangular" borderRadius="md" />
        <Skeleton data-testid="circular" variant="circular" borderRadius="md" />
      </>
    )
    expect(platform.painted('text').borderRadius).toBe(4)
    expect(platform.painted('rectangular').borderRadius).toBe(0)
    expect(platform.painted('rounded').borderRadius).toBe(8)
    expect(platform.painted('circular').borderRadius).toBe('50%')
  })

  it('is one line high when it is an empty text: an unseen space gives it its height', () => {
    renderThemed(
      <>
        <Skeleton data-testid="line" />
        <Skeleton data-testid="sized" height={20} width={100} />
        <Skeleton data-testid="box" variant="rectangular" />
      </>
    )
    expect(platform.textOf('line')).toBe('\u00a0')
    expect(platform.painted('line').height).toBe(platform.select({ web: 'auto', native: 'auto' }))
    expect(platform.textOf('sized')).toBe('')
    expect(platform.painted('sized')).toMatchObject({ width: 100, height: 20 })
    expect(platform.textOf('box')).toBe('')
  })

  it('takes the size of its content, which it holds unseen', () => {
    renderThemed(
      <>
        <Skeleton data-testid="skeleton" slotProps={{ content: { 'data-testid': 'content' } }}>
          A title
        </Skeleton>
        <Skeleton data-testid="wide" width={200}>
          A title
        </Skeleton>
      </>
    )
    expect(platform.textOf('content')).toBe('A title')
    expect(platform.painted('content')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { visibility: 'hidden', display: 'block' },
        native: { opacity: 0 },
      })
    )
    expect(platform.painted('skeleton')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { width: 'fit-content' },
        native: { alignSelf: 'flex-start' },
      })
    )
    expect(platform.painted('wide').width).toBe(200)
    expect(platform.painted('wide').alignSelf).toBe(
      platform.select({ web: 'auto', native: undefined })
    )
  })

  it('pulses by default, sweeps a wave, or stands still', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, animated })
    renderThemed(
      <>
        <Skeleton data-testid="pulse" />
        <Skeleton data-testid="wave" animation="wave" />
        <Skeleton data-testid="still" animation={false} />
      </>
    )
    expect(animationOf('pulse')).toMatch(/^keyframes-\w+ 2s ease-in-out infinite$/)
    expect(animationOf('still')).toBeUndefined()
    // The web's wave is a gradient fixed to the page; a phone's a band that sweeps across the skeleton.
    expect(platform.painted('wave')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { backgroundAttachment: 'fixed' },
        native: {},
      })
    )
    expect(animationOf('wave')).toEqual(
      platform.select({ web: expect.stringMatching(/ 1\.6s linear infinite$/), native: undefined })
    )
  })

  it("sweeps a phone's band, half the skeleton wide at its left, by a transform alone", () => {
    const theme = darkTheme as unknown as Parameters<typeof skeletonWaveStyles>[0]['theme']
    // The band sits at the left and moves from just before the skeleton to just past it.
    expect(skeletonWaveStyles({ theme })).toMatchObject({
      web: { display: 'none' },
      native: {
        position: 'absolute',
        left: 0,
        width: '50%',
        flexDirection: 'row',
        animationName: keyframes(skeletonSweepSteps),
      },
    })
    // A right-to-left app lays the band's `left` out from the right, as it laid out the `left` the band
    // once animated: the band sweeps from the right, as it did. The web draws no band.
    overlay.setRtl()
    try {
      expect(skeletonWaveStyles({ theme })).toMatchObject({
        native: {
          animationName: keyframes(
            platform.select({ web: skeletonSweepSteps, native: skeletonMirroredSweepSteps })
          ),
        },
      })
    } finally {
      overlay.setLtr()
    }
  })

  // The web's band is a gradient, clear at its edges; a phone draws none, so its band is slices of the
  // highlight, each as opaque as the gradient is over it.
  it("fades a phone's band in and out at its edges, in slices of the highlight", () => {
    const { container } = renderThemed(<Skeleton animation="wave" height={20} />)
    const slices = hostsOf('View').filter(
      (view) => painted(view).backgroundColor === darkTheme.skeleton.highlight
    )
    platform.select({
      // The root, and its band of slices, unseen (`display: none`) on the web, whose band is a gradient.
      web: () => {
        expect(container.querySelectorAll('span > span > span')).toHaveLength(12)
        const band = container.querySelector('span > span')
        expect(band && getComputedStyle(band).display).toBe('none')
      },
      native: () => {
        expect(slices.map((slice) => painted(slice).opacity)).toEqual(
          skeletonWaveSlices.map(({ strength }) => strength)
        )
        expect(painted(slices[0])).toMatchObject({ flexGrow: 1, flexBasis: 0 })
      },
    })()
  })

  it('keeps its own props from the element, and takes the style props, a style and `slotProps`', () => {
    renderThemed(
      <Skeleton
        data-testid="skeleton"
        m={1}
        style={faint}
        slotProps={{ root: { 'aria-label': 'Loading' } }}
      />
    )
    expect(platform.painted('skeleton')).toMatchObject({ margin: 8, opacity: 0.2 })
    expect(platform.hostProps('skeleton')['aria-label']).toBe('Loading')
    for (const name of ['variant', 'animation', 'width', 'height', 'hasChildren'])
      expect(platform.hostProps('skeleton')).not.toHaveProperty(name)
  })

  it('takes the looks of `theme.components.Skeleton` on its root and its content', () => {
    const theme = {
      ...darkTheme,
      components: {
        Skeleton: { styleOverrides: { root: { opacity: 0.5 }, content: { opacity: 0.1 } } },
      },
    }
    renderThemed(
      <Skeleton data-testid="skeleton" slotProps={{ content: { 'data-testid': 'content' } }}>
        Text
      </Skeleton>,
      theme
    )
    expect(platform.painted('skeleton')).toMatchObject({ opacity: 0.5 })
    expect(platform.painted('content')).toMatchObject({ opacity: 0.1 })
  })

  it('renders nothing but itself with no content, once sized', () => {
    renderThemed(<Skeleton data-testid="skeleton" variant="circular" width={40} height={40} />)
    expect(exists('skeleton')).toBe(true)
    expect(platform.painted('skeleton')).toMatchObject({ width: 40, height: 40 })
  })
})

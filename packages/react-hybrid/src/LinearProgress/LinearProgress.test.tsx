import { render } from '@testing-library/react'
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { ColorScope } from '../base/ColorScope'
import { animationOf } from '#root/test/animation'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { overlay } from '#root/test/overlay'
import { configureWithMotion } from '#root/test/transition'
import { sheetText, written } from '#root/test/written'
import { StyleSheet } from '..'
import {
  linearProgressBarSteps,
  linearProgressDotsSteps,
  linearProgressSecondaryBarSteps,
} from '@gild-ui/shared/styles/LinearProgress'
import { animated } from '../animated'
import { configure } from '../engine'
import { keyframes } from '../engine/styleEngine'
import { ThemeProvider } from '../ThemeProvider'
import { LinearProgress } from '.'

/** What the web's engine has written; a phone writes no rule. */
const writtenOnWeb = () =>
  platform.select({ web: written, native: () => ({ rules: 0, elements: 0 }) })()

const { faint } = StyleSheet.create({ faint: { opacity: 0.1 } })
const primary = darkTheme.palette.primary.main.toLowerCase()

/** A test id on every part, through `slotProps`. */
const named = {
  track: { 'data-testid': 'track' },
  dash: { 'data-testid': 'dash' },
  bar: { 'data-testid': 'bar' },
  secondaryBar: { 'data-testid': 'secondary' },
  traveler: { 'data-testid': 'traveler' },
}

const exists = (testId: string) => {
  try {
    platform.hostName(testId)
    return true
  } catch {
    return false
  }
}

/** The colour a part is painted in: `currentColor` on the web, which the browser computes; the colour itself on a phone. */
const paintOf = (testId: string) => String(platform.painted(testId).backgroundColor).toLowerCase()

describe('LinearProgress', () => {
  beforeEach(() => {
    // Without the motion driver a phone's binding says once that the moves are dropped.
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('is an indeterminate progressbar named Loading, as wide as its container and 4 high', () => {
    renderThemed(<LinearProgress data-testid="progress" slotProps={named} />)
    expect(platform.hostName('progress')).toBe(platform.select({ web: 'span', native: 'View' }))
    expect(platform.hostProps('progress')).toMatchObject({
      role: 'progressbar',
      'aria-label': 'Loading',
    })
    expect(platform.hostProps('progress')).not.toHaveProperty('aria-valuenow')
    expect(platform.painted('progress')).toMatchObject({
      position: 'relative',
      overflow: 'hidden',
      width: '100%',
      height: 4,
      ...platform.select<Record<string, unknown>>({ web: { display: 'block' }, native: {} }),
    })
    expect(['track', 'secondary', 'bar'].map(exists)).toEqual([true, true, true])
    expect(['dash', 'traveler'].map(exists)).toEqual([false, false])
    expect(platform.painted('track')).toMatchObject({ position: 'absolute', top: 0 })
  })

  it("paints its bars with the colour of the palette, the `currentColor` of the root on the web, and its track in the controls' track", () => {
    renderThemed(<LinearProgress data-testid="progress" color="error" slotProps={named} />)
    const error = darkTheme.palette.error.main.toLowerCase()
    expect(paintOf('bar')).toBe(error)
    expect(paintOf('track')).toBe(darkTheme.control.track.toLowerCase())
    expect(platform.painted('progress').color).toBe(
      platform.select({ web: error, native: undefined })
    )
  })

  it('takes the colour around it for `inherit`: the scope or the text on a phone', () => {
    renderThemed(
      <>
        <LinearProgress color="inherit" slotProps={{ bar: { 'data-testid': 'text' } }} />
        <ColorScope color="#123456">
          <LinearProgress color="inherit" slotProps={{ bar: { 'data-testid': 'scoped' } }} />
        </ColorScope>
      </>
    )
    // The web's parts take the colour of the text around them, which the page gives.
    expect(paintOf('text')).toBe(
      platform.select({ web: '#000000', native: darkTheme.text.initial.toLowerCase() })
    )
    expect(paintOf('scoped')).toBe(platform.select({ web: '#000000', native: '#123456' }))
  })

  it('shows its value, and says it, while determinate', () => {
    renderThemed(
      <LinearProgress
        data-testid="progress"
        variant="determinate"
        value={40}
        easing="ease-out"
        slotProps={named}
      />
    )
    expect(platform.hostProps('progress')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-valuenow': '40', 'aria-valuemin': '0', 'aria-valuemax': '100' },
        native: { 'aria-valuenow': 40, 'aria-valuemin': 0, 'aria-valuemax': 100 },
      })
    )
    expect(exists('secondary')).toBe(false)
    // As wide as the track on both: shifted back by what it does not show on the web, and scaled about
    // its left edge on a phone, where it covers the 40% that `width: 40%` did.
    expect(platform.painted('bar')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { left: 0, width: '100%', transform: 'translateX(-60%)' },
        native: { left: 0, width: '100%', transformOrigin: 'left', transform: [{ scaleX: 0.4 }] },
      })
    )
    expect(paintOf('bar')).toBe(primary)
  })

  it("scales a phone's bar from the right where the app lays a `left` out from the right, as its width grew", () => {
    // A right-to-left app swaps left and right: the bar's `left` is laid out from the right, as the `left`
    // of the bar that once grew was, and a phone scales it about its right edge. The web's `left` is the
    // left whatever the page's direction, and its shift is the same.
    overlay.setRtl()
    try {
      renderThemed(<LinearProgress variant="determinate" value={40} slotProps={named} />)
      expect(platform.painted('bar')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { width: '100%', transform: 'translateX(-60%)' },
          native: { width: '100%', transformOrigin: 'right', transform: [{ scaleX: 0.4 }] },
        })
      )
    } finally {
      overlay.setLtr()
    }
  })

  it("shows a buffer behind its value, with a dotted edge on the web and the track on a phone, in the controls' track", () => {
    renderThemed(
      <LinearProgress variant="determinate" value={30} buffer valueBuffer={60} slotProps={named} />
    )
    expect(exists('track')).toBe(false)
    expect(platform.painted('dash')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { backgroundSize: '10px 10px' },
        native: { backgroundColor: darkTheme.control.track.toLowerCase() },
      })
    )
    expect(platform.painted('secondary')).toMatchObject({
      opacity: 0.4,
      width: '100%',
      ...platform.select<Record<string, unknown>>({
        web: { transform: 'translateX(-40%)' },
        native: { transform: [{ scaleX: 0.6 }] },
      }),
    })
  })

  it('moves its bars through CSS variables on the web, writing no rule as its value changes', () => {
    const at = (step: number) => (
      <ThemeProvider theme={darkTheme}>
        <LinearProgress
          variant="determinate"
          buffer
          value={step * 4}
          valueBuffer={step * 5}
          easing="ease-in"
          slotProps={named}
        />
      </ThemeProvider>
    )
    // How the web eases a bar to its next value.
    const eased = {
      transitionProperty: 'transform',
      transitionDuration: '0.4s',
      transitionTimingFunction: 'ease-in',
    }
    const { rerender } = render(at(0))
    const before = writtenOnWeb()
    for (let step = 1; step <= 20; step += 1) rerender(at(step))
    expect(writtenOnWeb()).toEqual(before)
    expect(platform.painted('bar')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { transform: 'translateX(-20%)', ...eased },
        native: { transform: [{ scaleX: 0.8 }] },
      })
    )
    expect(platform.painted('secondary')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { transform: 'translateX(0%)', ...eased },
        native: { transform: [{ scaleX: 1 }] },
      })
    )
    // On the web the value is written on the bar that reads it: its variable, and nothing else.
    const ownVariable = () => {
      const bar = document.querySelector('[data-testid="bar"]') as HTMLElement
      return [[...bar.style], bar.style.getPropertyValue(bar.style[0])]
    }
    expect(
      platform.select({ web: ownVariable, native: () => [['--gild-value-'], '80%'] })()
    ).toEqual([[expect.stringMatching(/^--gild-value-/)], '80%'])
  })

  it('shows a new value at once with disableTransition, on the web and on a phone', () => {
    configureWithMotion()
    const view = (disableTransition: boolean) => (
      <ThemeProvider theme={darkTheme}>
        <LinearProgress
          variant="determinate"
          buffer
          value={30}
          valueBuffer={60}
          disableTransition={disableTransition}
          slotProps={named}
        />
      </ThemeProvider>
    )
    // What each bar's transition moves: its value's property, or nothing (`all` is the web's initial
    // value, which a duration of 0 runs at once; `none` the motion key a phone's part always has).
    const transitioned = () =>
      ['bar', 'secondary'].map((part) => platform.painted(part).transitionProperty)
    const { rerender } = render(view(false))
    expect(transitioned()).toEqual(['transform', 'transform'])
    rerender(view(true))
    const still = platform.select({ web: 'all', native: 'none' })
    expect(transitioned()).toEqual([still, still])
    expect(platform.hostProps('bar')).not.toHaveProperty('disableTransition')
  })

  it('sizes a spinning segment through a CSS variable on the web, writing no rule as it changes', () => {
    const at = (value: number) => (
      <ThemeProvider theme={darkTheme}>
        <LinearProgress variant="determinate" spinning value={value} slotProps={named} />
      </ThemeProvider>
    )
    const { rerender } = render(at(0))
    const before = writtenOnWeb()
    for (let step = 1; step <= 20; step += 1) rerender(at(step * 3))
    expect(writtenOnWeb()).toEqual(before)
    const segmentWidth = () => {
      const segment = document.querySelector('[data-testid="traveler"] > span') as Element
      return getComputedStyle(segment).width
    }
    expect(platform.select({ web: segmentWidth, native: () => '60%' })()).toBe('60%')
  })

  it('sends its value with the page on the web, as the fallback of its CSS variable', () => {
    platform.renderToString(
      <ThemeProvider theme={darkTheme}>
        <LinearProgress variant="determinate" value={30} />
      </ThemeProvider>
    )
    expect(platform.select({ web: sheetText, native: () => 'none' })()).toMatch(
      platform.select({
        web: /transform: translateX\(calc\(var\(--gild-value-\w+, 30%\) - 100%\)\)/,
        native: /^none$/,
      })
    )
  })

  it('sends a segment of its value along the track while spinning', () => {
    renderThemed(<LinearProgress variant="determinate" value={25} spinning slotProps={named} />)
    expect(exists('bar')).toBe(false)
    expect(platform.painted('traveler')).toMatchObject({ position: 'absolute' })
  })

  it('runs its bars while indeterminate or spinning', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, animated })
    renderThemed(
      <>
        <LinearProgress slotProps={named} />
        <LinearProgress
          variant="determinate"
          spinning
          easing="ease"
          slotProps={{ traveler: { 'data-testid': 'carrier' } }}
        />
      </>
    )
    expect(animationOf('bar')).toMatch(/^keyframes-\w+ 2\.1s cubic-bezier/)
    expect(String(animationOf('secondary'))).toMatch(/^keyframes-\w+ 2\.1s/)
    expect(animationOf('carrier')).toMatch(/^keyframes-\w+ 1\.4s ease infinite$/)
  })

  it('moves its bars by a transform alone, each as wide as the track', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, animated })
    renderThemed(
      <>
        <LinearProgress slotProps={named} />
        <LinearProgress
          variant="determinate"
          buffer
          value={30}
          slotProps={{ dash: { 'data-testid': 'dots' } }}
        />
      </>
    )
    // The steps of the web's, which move a transform and an opacity alone.
    expect(platform.painted('bar')).toMatchObject({
      left: 0,
      width: '100%',
      animationName: keyframes(linearProgressBarSteps),
    })
    expect(platform.painted('secondary')).toMatchObject({
      left: 0,
      width: '100%',
      animationName: keyframes(linearProgressSecondaryBarSteps),
    })
    // The dots of a buffer run on the web alone.
    const dots = keyframes(linearProgressDotsSteps)
    expect(
      platform.select({ web: () => platform.painted('dots').animationName, native: () => dots })()
    ).toBe(dots)
    // What the web's document holds: steps of a transform and an opacity, never of the layout.
    const properties = () =>
      [...document.styleSheets]
        .flatMap((sheet) => [...sheet.cssRules])
        .filter((rule) => rule instanceof CSSKeyframesRule)
        .flatMap((rule) =>
          [...rule.cssRules].flatMap((step) => [...(step as CSSKeyframeRule).style])
        )
    expect(
      new Set(platform.select({ web: properties, native: () => ['transform', 'opacity'] })())
    ).toEqual(new Set(['transform', 'opacity']))
  })

  it('turns round for a query, and rounds its ends with `round`', () => {
    renderThemed(
      <>
        <LinearProgress data-testid="query" variant="query" />
        <LinearProgress data-testid="round" round thickness={8} />
      </>
    )
    expect(platform.painted('query').transform).toBe('rotate(180deg)')
    expect(platform.painted('round')).toMatchObject({ borderRadius: 9999, height: 8 })
  })

  it('shows nothing of a value when `max` is 0, and no track without `showTrack`', () => {
    renderThemed(
      <LinearProgress variant="determinate" value={5} max={0} showTrack={false} slotProps={named} />
    )
    expect(exists('track')).toBe(false)
    expect(platform.painted('bar')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { transform: 'translateX(-100%)' },
        native: { transform: [{ scaleX: 0 }] },
      })
    )
  })

  it('keeps its own props from the element, and takes the style props and the styles of the slots', () => {
    renderThemed(
      <LinearProgress
        data-testid="progress"
        variant="determinate"
        value={50}
        m={1}
        slotProps={{ ...named, bar: { 'data-testid': 'bar', style: faint } }}
      />
    )
    expect(platform.painted('progress')).toMatchObject({ margin: 8 })
    expect(platform.painted('bar')).toMatchObject({ opacity: 0.1 })
    for (const name of ['variant', 'thickness', 'round', 'easing', 'tone', 'percent'])
      expect(platform.hostProps('bar')).not.toHaveProperty(name)
  })

  it('takes the looks of `theme.components.LinearProgress` on each slot', () => {
    const theme = {
      ...darkTheme,
      components: {
        LinearProgress: {
          styleOverrides: { root: { opacity: 0.5 }, track: { opacity: 0.3 } },
        },
      },
    }
    renderThemed(<LinearProgress data-testid="progress" slotProps={named} />, theme)
    expect(platform.painted('progress')).toMatchObject({ opacity: 0.5 })
    expect(platform.painted('track')).toMatchObject({ opacity: 0.3 })
  })
})

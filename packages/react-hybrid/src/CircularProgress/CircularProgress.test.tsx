import { render } from '@testing-library/react'
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { ColorScope } from '../base/ColorScope'
import { animationOf } from '#root/test/animation'
import { drawing } from '#root/test/drawing'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { sheetText, written } from '#root/test/written'
import { StyleSheet } from '..'
import { animated } from '../animated'
import { configure } from '../engine'
import { ThemeProvider } from '../ThemeProvider'
import { CircularProgress } from '.'

/** What the web's engine has written; a phone writes no rule. */
const writtenOnWeb = () =>
  platform.select({ web: written, native: () => ({ rules: 0, elements: 0 }) })()

const { own } = StyleSheet.create({ own: { opacity: 0.5 } })
const primary = darkTheme.palette.primary.main.toLowerCase()

/** The colour the drawing is in: the CSS colour of the root on the web, the drawing's on a phone. */
const toneOf = (testId: string) =>
  String(
    platform.select({
      web: platform.painted(testId).color,
      native: drawing(testId)[0].props.color,
    })
  ).toLowerCase()

describe('CircularProgress', () => {
  beforeEach(() => {
    // Without the motion driver a phone's binding says once that the turn is dropped.
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('is an indeterminate progressbar named Loading, a box of 40 with a ring in it', () => {
    renderThemed(<CircularProgress data-testid="progress" />)
    expect(platform.hostName('progress')).toBe(platform.select({ web: 'span', native: 'View' }))
    expect(platform.hostProps('progress')).toMatchObject({
      role: 'progressbar',
      'aria-label': 'Loading',
    })
    expect(platform.hostProps('progress')).not.toHaveProperty('aria-valuenow')
    expect(platform.painted('progress')).toMatchObject({ width: 40, height: 40, flexShrink: 0 })
    const [svg, circle] = drawing('progress')
    expect(svg.props).toMatchObject({ viewBox: '0 0 44 44', width: '100%', height: '100%' })
    expect(circle).toEqual({
      name: 'circle',
      props: {
        cx: 22,
        cy: 22,
        r: 18.4,
        strokeWidth: 3.6,
        stroke: 'currentColor',
        fill: 'none',
        strokeDasharray: '80,200',
        strokeDashoffset: 0,
      },
    })
    expect(toneOf('progress')).toBe(primary)
  })

  it('is in a line of text on the web', () => {
    renderThemed(<CircularProgress data-testid="progress" />)
    expect(platform.painted('progress')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { display: 'inline-flex' },
        native: {},
      })
    )
  })

  it('draws the arc of its value, and says its value, while determinate', () => {
    renderThemed(
      <CircularProgress data-testid="progress" variant="determinate" value={25} max={50} />
    )
    expect(platform.hostProps('progress')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-valuenow': '25', 'aria-valuemin': '0', 'aria-valuemax': '50' },
        native: { 'aria-valuenow': 25, 'aria-valuemin': 0, 'aria-valuemax': 50 },
      })
    )
    const [, arc] = drawing('progress')
    const circumference = 2 * Math.PI * 18.4
    expect(arc.props.strokeDasharray).toEqual(circumference)
    expect(arc.props.strokeDashoffset).toBeCloseTo(circumference / 2)
  })

  it('draws its arc through a CSS variable on the web, writing no rule as its value changes', () => {
    const at = (value: number) => (
      <ThemeProvider theme={darkTheme}>
        <CircularProgress
          variant="determinate"
          value={value}
          easing="ease-out"
          data-testid="progress"
          slotProps={{ circle: { 'data-testid': 'arc' } }}
        />
      </ThemeProvider>
    )
    const { rerender } = render(at(0))
    const before = writtenOnWeb()
    for (let step = 1; step <= 20; step += 1) rerender(at(step * 4))
    expect(writtenOnWeb()).toEqual(before)
    const circumference = 2 * Math.PI * 18.4
    // The phone draws the offset of its attribute; the web's style, which follows the variable, wins.
    expect(drawing('progress')[1].props.strokeDashoffset).toBeCloseTo(circumference * 0.2)
    // The web eases the arc to its next value; a phone draws it at once.
    const painted = platform.select({
      web: () => platform.painted('arc'),
      native: () => ({ strokeDashoffset: circumference * 0.2 }),
    })()
    expect(painted.strokeDashoffset).toBeCloseTo(circumference * 0.2)
    expect(painted).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {
          transitionProperty: 'stroke-dashoffset',
          transitionDuration: '0.3s',
          transitionTimingFunction: 'ease-out',
        },
        native: {},
      })
    )
  })

  it('draws a new value at once with disableTransition: the web eases it no more, a phone never did', () => {
    renderThemed(
      <CircularProgress
        variant="determinate"
        value={40}
        disableTransition
        data-testid="progress"
        slotProps={{ circle: { 'data-testid': 'arc' } }}
      />
    )
    const circumference = 2 * Math.PI * 18.4
    expect(drawing('progress')[1].props.strokeDashoffset).toBeCloseTo(circumference * 0.6)
    expect(
      platform.select({
        web: () => platform.painted('arc').transitionProperty,
        native: () => 'all',
      })()
    ).toBe('all')
    expect(platform.hostProps('progress')).not.toHaveProperty('disableTransition')
    expect(drawing('progress')[1].props).not.toHaveProperty('disableTransition')
  })

  it('draws a full ring when `max` is 0, as the offset is not a number', () => {
    renderThemed(
      <CircularProgress
        variant="determinate"
        max={0}
        slotProps={{ circle: { 'data-testid': 'arc' } }}
      />
    )
    expect(
      platform.select({ web: () => platform.painted('arc').strokeDashoffset, native: () => 0 })()
    ).toBe(0)
  })

  it('sends its arc with the page on the web, as the fallback of its CSS variable', () => {
    platform.renderToString(
      <ThemeProvider theme={darkTheme}>
        <CircularProgress variant="determinate" value={100} />
      </ThemeProvider>
    )
    expect(platform.select({ web: sheetText, native: () => 'none' })()).toMatch(
      platform.select({
        web: /stroke-dashoffset: calc\(var\(--gild-value-\w+, 0\) \* 1px\)/,
        native: /^none$/,
      })
    )
  })

  it("draws a track behind the arc in the controls' track, with the thickness, size and colour given", () => {
    renderThemed(
      <CircularProgress showTrack thickness={4} color="error" size="3rem" data-testid="p" />
    )
    const [, track, arc] = drawing('p')
    expect(track.props).toMatchObject({ strokeWidth: 4, r: 18 })
    expect(track.props).not.toHaveProperty('opacity')
    expect(String(track.props.stroke).toLowerCase()).toBe(darkTheme.control.track.toLowerCase())
    expect(arc.props.strokeWidth).toBe(4)
    expect(toneOf('p')).toBe(darkTheme.palette.error.main.toLowerCase())
    expect(platform.painted('p').width).toBe(48)
  })

  it('takes the colour around it for `inherit`: the CSS colour on the web, the scope or the text on a phone', () => {
    renderThemed(
      <>
        <CircularProgress data-testid="text" color="inherit" />
        <ColorScope color="#123456">
          <CircularProgress data-testid="scoped" color="inherit" />
        </ColorScope>
      </>
    )
    expect(platform.select({ web: undefined, native: drawing('text')[0].props.color })).toBe(
      platform.select({ web: undefined, native: darkTheme.text.initial })
    )
    expect(platform.select({ web: undefined, native: drawing('scoped')[0].props.color })).toBe(
      platform.select({ web: undefined, native: '#123456' })
    )
  })

  it('turns while indeterminate, or spinning, and stands still with a value', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, animated })
    renderThemed(
      <>
        <CircularProgress data-testid="indeterminate" />
        <CircularProgress data-testid="spinning" variant="determinate" spinning easing="ease" />
        <CircularProgress data-testid="still" variant="determinate" value={10} />
      </>
    )
    expect(animationOf('indeterminate')).toMatch(/^keyframes-\w+ 1\.4s linear infinite$/)
    expect(animationOf('spinning')).toMatch(/ 1\.4s ease infinite$/)
    expect(animationOf('still')).toBeUndefined()
  })

  it('keeps its own props from the element, and takes the style props, a style and `slotProps`', () => {
    renderThemed(
      <CircularProgress
        data-testid="progress"
        m={1}
        style={own}
        disableShrink
        slotProps={{ root: { 'aria-label': 'Uploading' } }}
      />
    )
    expect(platform.painted('progress')).toMatchObject({ margin: 8, opacity: 0.5 })
    expect(platform.hostProps('progress')['aria-label']).toBe('Uploading')
    for (const name of ['variant', 'size', 'thickness', 'spinning', 'easing', 'disableShrink'])
      expect(platform.hostProps('progress')).not.toHaveProperty(name)
  })

  it('takes the looks of `theme.components.CircularProgress` on its root', () => {
    const theme = {
      ...darkTheme,
      components: { CircularProgress: { styleOverrides: { root: { opacity: 0.3 } } } },
    }
    renderThemed(<CircularProgress data-testid="progress" showTrack />, theme)
    expect(platform.painted('progress')).toMatchObject({ opacity: 0.3 })
  })
})

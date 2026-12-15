import { resetForTests } from 'umber-style/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { ColorScope } from '../base/ColorScope'
import { animationOf } from '../../test/animation'
import { drawing } from '../../test/drawing'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { animated } from '../animated'
import { configure } from '../engine'
import { CircularProgress } from '.'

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
        strokeDasharray: platform.select<unknown>({ web: '80,200', native: [80, 200] }),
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
    expect(arc.props.strokeDasharray).toEqual(
      platform.select<unknown>({ web: circumference, native: [circumference] })
    )
    expect(arc.props.strokeDashoffset).toBeCloseTo(circumference / 2)
  })

  it('draws a faint track behind the arc, with the thickness, size and colour given', () => {
    renderThemed(
      <CircularProgress showTrack thickness={4} color="error" size="3rem" data-testid="p" />
    )
    const [, track, arc] = drawing('p')
    expect(track.props).toMatchObject({ opacity: 0.2, strokeWidth: 4, r: 18 })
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

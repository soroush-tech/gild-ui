import { render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { configureWithAnimation } from '../testing/animation'
import { drawn, forgetDrawings } from '../testing/svg'
import { hostProps, painted } from '#root/vitest.react-native'
import { CircularProgress } from '.'

vi.mock('../platform/svg', () => import('../testing/svg'))

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
const primary = darkTheme.palette.primary.main

describe('CircularProgress', () => {
  beforeEach(() => {
    // Without the motion driver the binding says once that the moves are dropped.
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.restoreAllMocks()
    forgetDrawings()
  })

  it('is an indeterminate progressbar named Loading, a view of 40 with a ring in it', () => {
    renderThemed(<CircularProgress data-testid="progress" />)
    expect(hostProps('progress')).toMatchObject({ role: 'progressbar', 'aria-label': 'Loading' })
    expect(hostProps('progress')).not.toHaveProperty('aria-valuenow')
    expect(painted('progress')).toMatchObject({ width: 40, height: 40, flexShrink: 0 })
    expect(drawn('Svg')[0]).toMatchObject({ viewBox: '0 0 44 44', width: '100%', height: '100%' })
    expect(drawn('Circle')).toEqual([
      {
        cx: 22,
        cy: 22,
        r: 18.4,
        strokeWidth: 3.6,
        stroke: primary,
        fill: 'none',
        strokeDasharray: [80, 200],
        strokeDashoffset: 0,
      },
    ])
  })

  it('draws the arc of its value, and says its value, while determinate', () => {
    renderThemed(
      <CircularProgress data-testid="progress" variant="determinate" value={25} max={50} />
    )
    expect(hostProps('progress')).toMatchObject({
      'aria-valuenow': 25,
      'aria-valuemin': 0,
      'aria-valuemax': 50,
    })
    const [arc] = drawn('Circle')
    const circumference = 2 * Math.PI * 18.4
    expect(arc.strokeDasharray).toEqual([circumference])
    expect(arc.strokeDashoffset).toBeCloseTo(circumference / 2)
  })

  it("draws a track behind the arc in the controls' track, with the thickness and the arc's color given", () => {
    renderThemed(
      <CircularProgress showTrack thickness={4} color="error" size="3rem" data-testid="p" />
    )
    const [track, arc] = drawn('Circle')
    const error = darkTheme.palette.error.main
    expect(track).toMatchObject({ strokeWidth: 4, stroke: darkTheme.control.track, r: 18 })
    expect(track.opacity).toBeUndefined()
    expect(arc.stroke).toBe(error)
    expect(painted('p').width).toBe(48)
  })

  it('takes the color of the text for inherit', () => {
    renderThemed(<CircularProgress color="inherit" />)
    expect(drawn('Circle')[0].stroke).toBe(darkTheme.text.initial)
  })

  it('keeps its own props from the view, and takes the style props and a style', () => {
    renderThemed(
      <CircularProgress
        data-testid="progress"
        m={1}
        style={sheet.own}
        disableShrink
        disableTransition
        slotProps={{ root: { 'aria-label': 'Uploading' } }}
      />
    )
    expect(painted('progress')).toMatchObject({ margin: 8, opacity: 0.5 })
    expect(hostProps('progress')['aria-label']).toBe('Uploading')
    for (const name of [
      'variant',
      'size',
      'thickness',
      'spinning',
      'easing',
      'disableShrink',
      'disableTransition',
    ]) {
      expect(hostProps('progress')).not.toHaveProperty(name)
    }
  })

  describe('with the motion driver', () => {
    beforeEach(configureWithAnimation)

    // A motion key named in an object style: the binding draws an animated view from the first render,
    // so the turn, a style of the props, mounts nothing again (its late-motion warning).
    it('names a motion key in an object style, turning or not', () => {
      renderThemed(<CircularProgress data-testid="still" variant="determinate" value={30} />)
      expect(painted('still')).toMatchObject({ transition: 'none 0ms ease' })
    })

    it('turns while indeterminate, or spinning, and stands still with a value', () => {
      renderThemed(
        <>
          <CircularProgress data-testid="indeterminate" />
          <CircularProgress data-testid="spinning" variant="determinate" spinning easing="ease" />
          <CircularProgress data-testid="still" variant="determinate" value={10} />
        </>
      )
      expect(painted('indeterminate')).toMatchObject({
        animationName: expect.stringMatching(/^keyframes-\w+$/),
        animationDuration: 1400,
        animationTimingFunction: 'linear',
        animationIterationCount: 'infinite',
      })
      expect(painted('spinning')).toMatchObject({
        animationDuration: 1400,
        animationTimingFunction: 'ease',
        animationIterationCount: 'infinite',
      })
      expect(painted('still')).not.toHaveProperty('animationName')
    })
  })
})

import { render } from '@testing-library/react'
import { I18nManager } from 'react-native'
import { keyframes } from '@umber-style/core'
import {
  linearProgressBarSteps,
  linearProgressSecondaryBarSteps,
} from '@gild-ui/shared/styles/LinearProgress'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { configureWithAnimation } from '../testing/animation'
import { hostProps, painted } from '#root/vitest.react-native'
import { LinearProgress } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
const primary = darkTheme.palette.primary.main

/** The slots of a bar, each given a `testID` named after it. */
const slots = Object.fromEntries(
  ['root', 'track', 'dash', 'bar', 'traveler', 'segment', 'secondaryBar'].map((slot) => [
    slot,
    { 'data-testid': slot },
  ])
)

describe('LinearProgress', () => {
  beforeEach(() => {
    // Without the motion driver the binding says once that the moves are dropped.
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => vi.restoreAllMocks())

  it('is an indeterminate progressbar named Loading, a track as wide as the screen', () => {
    renderThemed(<LinearProgress slotProps={slots} />)
    expect(hostProps('root')).toMatchObject({ role: 'progressbar', 'aria-label': 'Loading' })
    expect(hostProps('root')).not.toHaveProperty('aria-valuenow')
    expect(painted('root')).toMatchObject({
      position: 'relative',
      overflow: 'hidden',
      width: '100%',
      height: 4,
    })
    // The controls' track, as a Switch that is off.
    expect(painted('track').backgroundColor).toBe(darkTheme.control.track)
    expect(painted('track').opacity).toBeUndefined()
    expect(painted('bar')).toMatchObject({ backgroundColor: primary, position: 'absolute' })
    expect(painted('secondaryBar')).toMatchObject({ backgroundColor: primary })
  })

  it('shows its value as the scale of the bar from the start edge of the track, and says it', () => {
    renderThemed(<LinearProgress variant="determinate" value={150} max={200} slotProps={slots} />)
    expect(hostProps('root')).toMatchObject({
      'aria-valuenow': 150,
      'aria-valuemin': 0,
      'aria-valuemax': 200,
    })
    // As wide as the track and scaled about its left edge: it covers the 75% that width: 75% did.
    expect(painted('bar')).toMatchObject({
      left: 0,
      width: '100%',
      transformOrigin: 'left',
      transform: [{ scaleX: 0.75 }],
      backgroundColor: primary,
    })
    expect(painted('bar')).not.toHaveProperty('right')
    expect(document.querySelector('[data-testid="secondaryBar"]')).toBeNull()
  })

  it('scales the bar from the right where the app lays a `left` out from the right, as its width grew', () => {
    // A right-to-left app swaps left and right: the bar's `left` is laid out from the right, as the
    // `left` of the bar that once grew was, and it is scaled about its right edge.
    vi.spyOn(I18nManager, 'getConstants').mockReturnValue({
      isRTL: true,
      doLeftAndRightSwapInRTL: true,
    })
    renderThemed(<LinearProgress variant="determinate" value={40} slotProps={slots} />)
    expect(painted('bar')).toMatchObject({
      left: 0,
      width: '100%',
      transformOrigin: 'right',
      transform: [{ scaleX: 0.4 }],
    })
  })

  it('draws the buffer behind the value, on the faint track', () => {
    renderThemed(
      <LinearProgress
        variant="determinate"
        buffer
        value={30}
        valueBuffer={60}
        color="error"
        slotProps={slots}
      />
    )
    expect(painted('dash').backgroundColor).toBe(darkTheme.control.track)
    expect(painted('secondaryBar')).toMatchObject({
      width: '100%',
      transform: [{ scaleX: 0.6 }],
      opacity: 0.4,
    })
    expect(painted('bar').transform).toEqual([{ scaleX: 0.3 }])
  })

  it('carries two segments of the value along the track while spinning', () => {
    renderThemed(<LinearProgress variant="determinate" spinning value={40} slotProps={slots} />)
    expect(painted('traveler')).toMatchObject({ position: 'absolute' })
    expect(painted('segment')).toMatchObject({ width: '40%', left: '-100%' })
  })

  it('leaves the track out, turns over for a query, and rounds its ends', () => {
    renderThemed(
      <LinearProgress variant="query" showTrack={false} round thickness={8} slotProps={slots} />
    )
    expect(document.querySelector('[data-testid="track"]')).toBeNull()
    expect(painted('root')).toMatchObject({
      // A transform written as text, which the platform reads as the web's.
      transform: 'rotate(180deg)',
      borderRadius: 9999,
      height: 8,
    })
  })

  it('takes the color of the text for inherit, and keeps its own props from the views', () => {
    renderThemed(<LinearProgress color="inherit" m={1} slotProps={slots} />)
    expect(painted('bar').backgroundColor).toBe(darkTheme.text.initial)
    expect(painted('track').backgroundColor).toBe(darkTheme.control.track)
    expect(painted('root').margin).toBe(8)
    for (const name of ['variant', 'thickness', 'round', 'color']) {
      expect(hostProps('root')).not.toHaveProperty(name)
    }
    for (const name of ['tone', 'variant', 'easing']) {
      expect(hostProps('bar')).not.toHaveProperty(name)
    }
  })

  it('takes a style, after the style of its root slot', () => {
    renderThemed(<LinearProgress style={sheet.own} slotProps={slots} />)
    expect(painted('root').opacity).toBe(0.5)
  })

  describe('with the motion driver', () => {
    beforeEach(configureWithAnimation)

    it('moves the bars of an indeterminate bar', () => {
      renderThemed(<LinearProgress slotProps={slots} />)
      expect(painted('bar')).toMatchObject({
        animationName: expect.stringMatching(/^keyframes-\w+$/),
        animationDuration: 2100,
        animationTimingFunction: 'cubic-bezier(0.65, 0.815, 0.735, 0.395)',
      })
      expect(painted('secondaryBar')).toMatchObject({
        animationDelay: 1150,
        animationIterationCount: 'infinite',
      })
    })

    it('moves the bars by a transform alone, each as wide as the track', () => {
      renderThemed(<LinearProgress slotProps={slots} />)
      // The steps of the web's, which move a transform alone.
      expect(painted('bar')).toMatchObject({
        left: 0,
        width: '100%',
        animationName: keyframes(linearProgressBarSteps),
      })
      expect(painted('secondaryBar')).toMatchObject({
        left: 0,
        width: '100%',
        animationName: keyframes(linearProgressSecondaryBarSteps),
      })
    })

    // A motion key named in an object style: the binding draws an animated view from the first render,
    // so a bar whose animation is a style of its props mounts nothing again (its late-motion warning).
    it('names a motion key in an object style of each moving bar, whatever it does', () => {
      renderThemed(
        <>
          <LinearProgress
            variant="determinate"
            buffer
            value={30}
            valueBuffer={60}
            disableTransition
            slotProps={slots}
          />
          <LinearProgress
            variant="determinate"
            spinning
            slotProps={{ traveler: { 'data-testid': 'spinning' } }}
          />
        </>
      )
      for (const part of ['bar', 'secondaryBar', 'spinning'])
        expect(painted(part)).toHaveProperty('transition')
    })

    it('eases a value by its transform alone, and carries the spinning segments', () => {
      renderThemed(
        <>
          <LinearProgress variant="determinate" value={10} easing="ease" slotProps={slots} />
          <LinearProgress
            variant="determinate"
            spinning
            slotProps={{ traveler: { 'data-testid': 'spinning' } }}
          />
        </>
      )
      expect(painted('bar').transition).toBe('transform 400ms ease')
      expect(painted('spinning')).toMatchObject({
        animationDuration: 1400,
        animationTimingFunction: 'linear',
        animationIterationCount: 'infinite',
      })
    })

    it('sets a value at once with disableTransition: no transition on either bar', () => {
      renderThemed(
        <LinearProgress
          variant="determinate"
          buffer
          value={30}
          valueBuffer={60}
          disableTransition
          slotProps={slots}
        />
      )
      expect(painted('bar').transform).toEqual([{ scaleX: 0.3 }])
      expect(painted('secondaryBar').transform).toEqual([{ scaleX: 0.6 }])
      // No transition of the transform: only the motion key every moving bar names, which eases nothing.
      expect(painted('bar').transition).toBe('none 0ms ease')
      expect(painted('secondaryBar').transition).toBe('none 0ms ease')
      expect(hostProps('bar')).not.toHaveProperty('disableTransition')
    })
  })
})

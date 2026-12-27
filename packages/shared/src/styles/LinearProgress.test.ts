import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  linearProgressBarShouldForwardProp,
  linearProgressBarSteps,
  linearProgressBarStyles,
  linearProgressDashStyles,
  linearProgressDotsSteps,
  linearProgressSecondaryBarSteps,
  linearProgressSecondaryBarStyles,
  linearProgressSegmentShouldForwardProp,
  linearProgressSegmentStyles,
  linearProgressShift,
  linearProgressShouldForwardProp,
  linearProgressStyles,
  linearProgressTrackStyles,
  linearProgressTravelerStyles,
  linearProgressValues,
} from './LinearProgress'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme
const [base, thickness, color, direction, round] = linearProgressStyles
// A live value as a style reads it: the reference to its CSS variable.
const live = { get: () => 30, toString: () => 'var(--value, 30%)' }
const values = {
  variant: 'determinate',
  buffer: false,
  spinning: false,
  value: 50,
  valueBuffer: undefined,
  min: 0,
  max: 100,
} as const

describe('the styles of LinearProgress', () => {
  it('reads the value and the buffer as percentages, clamped between min and max', () => {
    expect(linearProgressValues(values)).toEqual({
      isDeterminate: true,
      isBuffer: false,
      isSpinning: false,
      normalizedValue: 50,
      valuePercent: 50,
      bufferPercent: 0,
    })
    expect(
      linearProgressValues({ ...values, buffer: true, spinning: true, valueBuffer: 300 })
    ).toMatchObject({ isBuffer: true, isSpinning: true, bufferPercent: 100 })
    expect(
      linearProgressValues({ ...values, variant: 'query', buffer: true, spinning: true })
    ).toMatchObject({ isDeterminate: false, isBuffer: false, isSpinning: false })
    expect(linearProgressValues({ ...values, max: 0, value: undefined }).valuePercent).toBe(0)
  })

  it('shifts a bar as wide as the track to show its percentage, read from a CSS variable', () => {
    expect(linearProgressShift(live)).toEqual({
      transform: 'translateX(calc(var(--value, 30%) - 100%))',
    })
  })

  it('is a block of its thickness, 4 by default, in its color', () => {
    expect(base).toMatchObject({ display: 'block', overflow: 'hidden', width: '100%' })
    expect(thickness({ theme })).toEqual({ height: 4 })
    expect(thickness({ theme, thickness: '0.5rem' })).toEqual({ height: '0.5rem' })
    expect(color({ theme })).toEqual({ color: darkTheme.palette.primary.main })
    expect(color({ theme, color: 'error' })).toEqual({ color: darkTheme.palette.error.main })
    expect(color({ theme, color: 'inherit' })).toEqual({})
  })

  it('turns over for a query, and is a pill when round', () => {
    expect(direction({ theme, variant: 'query' })).toEqual({ transform: 'rotate(180deg)' })
    expect(direction({ theme })).toEqual({})
    expect(round({ theme, round: true })).toEqual({ borderRadius: '9999px' })
    expect(round({ theme })).toEqual({})
  })

  it('moves the bars of an indeterminate bar, and eases those of a value', () => {
    expect(linearProgressBarStyles({})).toMatchObject({
      animationDuration: 2100,
      animationTimingFunction: 'cubic-bezier(0.65, 0.815, 0.735, 0.395)',
      animationIterationCount: 'infinite',
    })
    expect(linearProgressBarStyles({ variant: 'determinate' })).toMatchObject({
      width: '100%',
      transition: 'transform 400ms linear',
    })
    expect(linearProgressSecondaryBarStyles({})).toMatchObject({
      animationDuration: 2100,
      animationTimingFunction: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
      animationDelay: 1150,
      animationIterationCount: 'infinite',
    })
    expect(linearProgressSecondaryBarStyles({ buffer: true, easing: 'ease' })).toMatchObject({
      opacity: 0.4,
      transition: 'transform 400ms ease',
    })
  })

  it('eases no value with disableTransition: the bars follow it at once', () => {
    const bar = linearProgressBarStyles({ variant: 'determinate', disableTransition: true })
    expect(bar).toMatchObject({ width: '100%' })
    expect(Object.keys(bar).filter((key) => key.startsWith('transition'))).toEqual([])
    const buffer = linearProgressSecondaryBarStyles({ buffer: true, disableTransition: true })
    expect(buffer).toMatchObject({ opacity: 0.4 })
    expect(Object.keys(buffer).filter((key) => key.startsWith('transition'))).toEqual([])
    // An indeterminate bar keeps its animation: it has no value to follow.
    expect(linearProgressBarStyles({ disableTransition: true })).toMatchObject({
      animationDuration: 2100,
    })
  })

  it('moves the bars by a transform alone, as wide as the track', () => {
    for (const steps of [
      linearProgressBarSteps,
      linearProgressSecondaryBarSteps,
      linearProgressDotsSteps,
    ]) {
      for (const step of Object.values(steps)) {
        expect(Object.keys(step).every((key) => key === 'transform' || key === 'opacity')).toBe(
          true
        )
      }
    }
    for (const bar of [linearProgressBarStyles({}), linearProgressSecondaryBarStyles({})]) {
      expect(bar).toMatchObject({ left: 0, width: '100%' })
      expect(bar).not.toHaveProperty('transformOrigin')
    }
  })

  // The bar of a step that was `left: L; right: R`, in percent of the track, moved about its middle:
  // the same span of the track.
  const sweep = (left: number, right: number) =>
    `translateX(${(left - right) / 2}%) scaleX(${(100 - left - right) / 100})`

  it('sweeps the bars over the same spans of the track as left and right did', () => {
    expect(linearProgressBarSteps).toEqual({
      '0%': { transform: sweep(-35, 100) },
      '60%': { transform: sweep(100, -90) },
      '100%': { transform: sweep(100, -90) },
    })
    expect(linearProgressBarSteps['0%'].transform).toBe('translateX(-67.5%) scaleX(0.35)')
    expect(linearProgressBarSteps['60%'].transform).toBe('translateX(95%) scaleX(0.9)')
    expect(linearProgressSecondaryBarSteps).toEqual({
      '0%': { transform: sweep(-200, 100) },
      '60%': { transform: sweep(107, -8) },
      '100%': { transform: sweep(107, -8) },
    })
    expect(linearProgressSecondaryBarSteps['0%'].transform).toBe('translateX(-150%) scaleX(2)')
    expect(linearProgressSecondaryBarSteps['60%'].transform).toBe('translateX(57.5%) scaleX(0.01)')
  })

  it('runs the dots of a buffer by moving their band, which reaches 200px past the end', () => {
    expect(linearProgressDotsSteps).toEqual({
      '0%': { opacity: 1, transform: 'translateX(0px)' },
      '60%': { opacity: 0, transform: 'translateX(0px)' },
      '100%': { opacity: 1, transform: 'translateX(-200px)' },
    })
    expect(linearProgressDashStyles({ theme })).toMatchObject({
      left: 0,
      right: '-200px',
      backgroundSize: '10px 10px',
    })
  })

  it('carries two segments of the value one track apart while spinning', () => {
    expect(linearProgressTravelerStyles({})).toMatchObject({
      animationDuration: 1400,
      animationTimingFunction: 'linear',
      animationIterationCount: 'infinite',
    })
    expect(linearProgressTravelerStyles({ easing: 'ease-in' }).animationTimingFunction).toBe(
      'ease-in'
    )
    expect(linearProgressSegmentStyles({ percent: 40 })).toMatchObject({ left: 0, width: '40%' })
    expect(linearProgressSegmentStyles({ percent: 40, isCopy: true }).left).toBe('-100%')
    expect(linearProgressSegmentStyles({ percent: live }).width).toBe(live)
  })

  it("draws a track in the controls' track, or the dotted edge of a buffer in it", () => {
    expect(linearProgressTrackStyles({ theme })).toEqual({
      position: 'absolute',
      inset: 0,
      backgroundColor: darkTheme.control.track,
    })
    expect(linearProgressDashStyles({ theme })).not.toHaveProperty('opacity')
    expect(linearProgressDashStyles({ theme })).toMatchObject({
      backgroundImage: `radial-gradient(${darkTheme.control.track} 0%, ${darkTheme.control.track} 16%, transparent 42%)`,
      animationDuration: 3000,
      animationTimingFunction: 'linear',
      animationIterationCount: 'infinite',
    })
  })

  it('keeps its own props from the elements', () => {
    expect(linearProgressShouldForwardProp('valueBuffer')).toBe(false)
    expect(linearProgressShouldForwardProp('role')).toBe(true)
    expect(linearProgressBarShouldForwardProp('buffer')).toBe(false)
    expect(linearProgressBarShouldForwardProp('variant')).toBe(false)
    expect(linearProgressBarShouldForwardProp('easing')).toBe(false)
    expect(linearProgressBarShouldForwardProp('disableTransition')).toBe(false)
    expect(linearProgressShouldForwardProp('disableTransition')).toBe(false)
    expect(linearProgressBarShouldForwardProp('id')).toBe(true)
    expect(linearProgressSegmentShouldForwardProp('percent')).toBe(false)
    expect(linearProgressSegmentShouldForwardProp('isCopy')).toBe(false)
    expect(linearProgressSegmentShouldForwardProp('id')).toBe(true)
  })
})

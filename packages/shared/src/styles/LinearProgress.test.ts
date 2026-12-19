import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  linearProgressBarShouldForwardProp,
  linearProgressBarStyles,
  linearProgressDashStyles,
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

  it('draws a faint track, or the dotted edge of a buffer', () => {
    expect(linearProgressTrackStyles).toMatchObject({ opacity: 0.2, inset: 0 })
    expect(linearProgressDashStyles).toMatchObject({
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
    expect(linearProgressBarShouldForwardProp('id')).toBe(true)
    expect(linearProgressSegmentShouldForwardProp('percent')).toBe(false)
    expect(linearProgressSegmentShouldForwardProp('isCopy')).toBe(false)
    expect(linearProgressSegmentShouldForwardProp('id')).toBe(true)
  })
})

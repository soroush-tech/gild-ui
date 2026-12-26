import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  circularProgressCircleShouldForwardProp,
  circularProgressCircleStyles,
  circularProgressGeometry,
  circularProgressShouldForwardProp,
  circularProgressStyles,
  circularProgressSystemProps,
  circularProgressTrackStyles,
} from './CircularProgress'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme
const [color, size, rotation] = circularProgressStyles

describe('the styles of CircularProgress', () => {
  it('measures the ring of a value, clamped between min and max', () => {
    const { r, circumference, dashOffset } = circularProgressGeometry({
      thickness: 4,
      value: 25,
      min: 0,
      max: 100,
    })
    expect(r).toBe(18)
    expect(circumference).toBeCloseTo(2 * Math.PI * 18)
    expect(dashOffset).toBeCloseTo(circumference * 0.75)
    const empty = circularProgressGeometry({ thickness: 4, value: undefined, min: 0, max: 100 })
    expect(empty.dashOffset).toBeCloseTo(empty.circumference)
    const over = circularProgressGeometry({ thickness: 4, value: 400, min: 0, max: 100 })
    expect(over.dashOffset).toBe(0)
  })

  it("takes the palette's main color, the theme's default color, or the color around it", () => {
    expect(color({ theme, color: 'secondary' })).toEqual({
      color: darkTheme.palette.secondary.main,
    })
    expect(color({ theme })).toEqual({ color: darkTheme.palette.primary.main })
    expect(color({ theme, color: 'inherit' })).toEqual({})
  })

  it('is a square of its size, 40 by default', () => {
    expect(size({ theme })).toMatchObject({ width: 40, height: 40, display: 'inline-flex' })
    expect(size({ theme, size: '3rem' })).toMatchObject({ width: '3rem', height: '3rem' })
  })

  it('turns while indeterminate, or spinning, with its easing', () => {
    expect(rotation({})).toMatchObject({
      animationName: expect.stringMatching(/^keyframes-\w+$/),
      animationDuration: 1400,
      animationTimingFunction: 'linear',
      animationIterationCount: 'infinite',
    })
    expect(rotation({ variant: 'determinate' })).toEqual({})
    expect(rotation({ variant: 'determinate', spinning: true, easing: 'ease' })).toMatchObject({
      animationDuration: 1400,
      animationTimingFunction: 'ease',
      animationIterationCount: 'infinite',
    })
  })

  it('draws a dash that grows and shrinks, or the arc of the value', () => {
    // The offset as a style reads it: the reference to its CSS variable.
    const dashOffset = { get: () => 25, toString: () => 'var(--offset, 25px)' }
    const geometry = { circumference: 100, dashOffset }
    const indeterminate = circularProgressCircleStyles({ variant: 'indeterminate', ...geometry })
    expect(indeterminate).toMatchObject({ strokeDasharray: '80px, 200px', strokeDashoffset: '0px' })
    expect(indeterminate).toMatchObject({
      animationName: expect.stringMatching(/^keyframes-\w+$/),
      animationDuration: 1400,
      animationTimingFunction: 'ease-in-out',
      animationIterationCount: 'infinite',
    })
    expect(
      circularProgressCircleStyles({ variant: 'indeterminate', disableShrink: true, ...geometry })
    ).not.toHaveProperty('animationName')
    expect(
      circularProgressCircleStyles({ variant: 'determinate', easing: 'linear', ...geometry })
    ).toEqual({
      fill: 'none',
      stroke: 'currentColor',
      strokeDasharray: '100px',
      strokeDashoffset: dashOffset,
      transition: 'stroke-dashoffset 300ms linear',
    })
    // With disableTransition the arc follows its value at once.
    expect(
      circularProgressCircleStyles({ variant: 'determinate', disableTransition: true, ...geometry })
    ).toEqual({
      fill: 'none',
      stroke: 'currentColor',
      strokeDasharray: '100px',
      strokeDashoffset: dashOffset,
    })
    expect(circularProgressTrackStyles).toEqual({
      fill: 'none',
      stroke: 'currentColor',
      opacity: 0.2,
    })
  })

  it('keeps its own props from the elements, and its size from the layout props', () => {
    expect(circularProgressShouldForwardProp('thickness')).toBe(false)
    expect(circularProgressShouldForwardProp('role')).toBe(true)
    expect(circularProgressCircleShouldForwardProp('dashOffset')).toBe(false)
    expect(circularProgressCircleShouldForwardProp('disableTransition')).toBe(false)
    expect(circularProgressShouldForwardProp('disableTransition')).toBe(false)
    expect(circularProgressCircleShouldForwardProp('cx')).toBe(true)
    const [, layout] = circularProgressSystemProps
    expect(layout({ theme: darkTheme, size: 40, width: 10 })).toEqual({ width: 10 })
  })
})

import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  skeletonContentStyles,
  skeletonMirroredSweepSteps,
  skeletonPulse,
  skeletonReducedMotion,
  skeletonShouldForwardProp,
  skeletonStyles,
  skeletonSweepSteps,
  skeletonWaveSlices,
  skeletonWidth,
} from './Skeleton'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme
const [base, shape, radius, circular, animation, dimension] = skeletonStyles

describe("the slices of a phone's wave", () => {
  it('fade in to the middle and out again, as the web gradient does, each its own key', () => {
    // In twelfths: the middle of each slice, from its start to its end.
    const twelfths = skeletonWaveSlices.map(({ strength }) => Math.round(strength * 12))
    expect(twelfths).toEqual([1, 3, 5, 7, 9, 11, 11, 9, 7, 5, 3, 1])
    expect(new Set(skeletonWaveSlices.map(({ key }) => key)).size).toBe(12)
  })
})

describe('the styles of Skeleton', () => {
  it("is a block filled with the theme's skeleton.base, whatever the colour of its text", () => {
    expect(base({ theme })).toEqual({ display: 'block', backgroundColor: darkTheme.skeleton.base })
    const green = { ...theme, text: { ...theme.text, primary: theme.palette.success.main } }
    expect(base({ theme: green }).backgroundColor).toBe(darkTheme.skeleton.base)
  })

  it('takes the radius of its shape, of the prop, and of a circle last', () => {
    expect(shape({ theme: darkTheme, variant: 'text' })).toEqual({
      borderRadius: darkTheme.radii.sm,
    })
    expect(radius({ theme: darkTheme, borderRadius: 'lg' })).toEqual({
      borderRadius: darkTheme.radii.lg,
    })
    expect(circular({ theme, variant: 'circular' })).toEqual({ borderRadius: '50%' })
    expect(circular({ theme, variant: 'text' })).toEqual({})
  })

  it('pulses, waves, or stands still, and stands still for reduced motion', () => {
    expect(animation({ theme, animation: 'pulse' })).toBe(skeletonPulse)
    expect(skeletonPulse).toMatchObject({
      animationDuration: 2000,
      animationTimingFunction: 'ease-in-out',
      animationIterationCount: 'infinite',
    })
    expect(animation({ theme, animation: 'wave' })).toMatchObject({
      backgroundAttachment: 'fixed',
      animationDuration: 1600,
      animationTimingFunction: 'linear',
      animationIterationCount: 'infinite',
      backgroundImage: `linear-gradient(90deg, transparent, ${darkTheme.skeleton.highlight}, transparent)`,
    })
    expect(animation({ theme, animation: false })).toEqual({})
    expect(skeletonReducedMotion).toEqual({
      '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
    })
  })

  it("gives an empty text a line's height, and another shape the size given", () => {
    expect(dimension({ theme, variant: 'text' })).toEqual({
      width: undefined,
      height: 'auto',
      '&:empty::before': { content: String.raw`"\00a0"` },
    })
    expect(dimension({ theme, variant: 'text', height: 10 })).toEqual({
      width: undefined,
      height: 10,
    })
    expect(dimension({ theme, variant: 'rectangular', width: 20 })).toEqual({
      width: 20,
      height: undefined,
    })
  })

  it('is as wide as its content when it has some and no width', () => {
    expect(skeletonWidth(undefined, true)).toBe('fit-content')
    expect(skeletonWidth(undefined, false)).toBeUndefined()
    expect(skeletonWidth(30, true)).toBe(30)
    expect(skeletonContentStyles).toEqual({ visibility: 'hidden', display: 'block' })
  })

  it("sweeps a phone's band, half the skeleton wide, by a transform alone", () => {
    // A percent of the band's own width, which is half the skeleton's: -100% and 200% put it at -50%
    // and 100% of the skeleton, where `left` ran from and to.
    expect(skeletonSweepSteps).toEqual({
      from: { transform: 'translateX(-100%)' },
      to: { transform: 'translateX(200%)' },
    })
    // Laid out from the right, the band sits at the right and sweeps to the left, over the same span.
    expect(skeletonMirroredSweepSteps).toEqual({
      from: { transform: 'translateX(100%)' },
      to: { transform: 'translateX(-200%)' },
    })
    const properties = [skeletonSweepSteps, skeletonMirroredSweepSteps].flatMap((steps) =>
      Object.values(steps).flatMap((step) => Object.keys(step))
    )
    expect(new Set(properties)).toEqual(new Set(['transform']))
  })

  it('keeps its own props from the element', () => {
    expect(skeletonShouldForwardProp('animation')).toBe(false)
    expect(skeletonShouldForwardProp('id')).toBe(true)
  })
})

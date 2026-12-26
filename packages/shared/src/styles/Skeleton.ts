import { animation as motionAnimation } from '@umber-style/motion'
import { keyframes } from '@umber-style/core'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { system, variant as styledVariant, space } from '@soroush.tech/styled-system'
import type { SkeletonAnimation, SkeletonVariant } from '../props/Skeleton'
import type { StyleTheme } from '../theme/themes'

export const skeletonShouldForwardProp = createShouldForwardProp([
  ...props,
  'variant',
  'animation',
  'width',
  'height',
])

/** The style props of the root. */
export const skeletonSystemProps = [space]

// Opacity fade - size-independent, so every skeleton on the page reads identically.
const pulse = keyframes({
  '0%': { opacity: 1 },
  '50%': { opacity: 0.4 },
  '100%': { opacity: 1 },
})

// Sweeps the shimmer band across the viewport, not the element - see the wave branch of the animation.
const wave = keyframes({
  from: { backgroundPositionX: '100vw' },
  to: { backgroundPositionX: '-100vw' },
})

// A phone's wave is a band half the skeleton wide, set at its left, that moves by a transform alone, so
// nothing is laid out again on a frame. A percent of a translation is of the band's own width: -100% is
// half the skeleton before its start and 200% its whole width on, so the band sweeps from just before
// the skeleton to just past it, as `left` once ran from -50% to 100%.

/** The steps of a phone's wave: the band sweeps from the left to the right. */
export const skeletonSweepSteps = {
  from: { transform: 'translateX(-100%)' },
  to: { transform: 'translateX(200%)' },
}

/**
 * The steps of a phone's wave where the platform lays a `left` out from the right (a right-to-left app
 * that swaps left and right): the band, set at the right, sweeps from the right to the left.
 */
export const skeletonMirroredSweepSteps = {
  from: { transform: 'translateX(100%)' },
  to: { transform: 'translateX(-200%)' },
}

/** How many slices a phone's band of the wave is drawn in. */
const WAVE_SLICES = 12

/**
 * The slices of a phone's band of the wave, from its start to its end: the web's band is a gradient,
 * clear at its edges and the highlight at its middle; a phone draws no gradient, so the band is slices
 * of the highlight, each as opaque (`strength`) as the gradient is on average over it.
 */
export const skeletonWaveSlices = Array.from({ length: WAVE_SLICES }, (_, index) => ({
  key: `slice-${index}`,
  strength: 1 - Math.abs((2 * index + 1) / WAVE_SLICES - 1),
}))

/** The animation of a pulse: the opacity falls and rises. */
export const skeletonPulse = motionAnimation({
  keyframes: pulse,
  duration: 2000,
  easing: 'ease-in-out',
  iterations: 'infinite',
  reduce: 'none',
})

/** What the styles of the root read. */
interface SkeletonStyleProps {
  variant?: SkeletonVariant
  animation?: SkeletonAnimation
  width?: number | string
  height?: number | string
  theme: StyleTheme
}

// Default corner radius for the non-circular shapes. An explicit borderRadius prop overrides these.
// text → theme.radii.sm  /  rectangular → theme.radii.sq (0)
const shapeVariants = styledVariant({
  prop: 'variant',
  variants: {
    text: { borderRadius: 'sm' },
    rectangular: { borderRadius: 'sq' },
  },
})

// borderRadius → theme.radii scale. Composed after shapeVariants so it overrides.
const radiusSystem = system({
  borderRadius: { property: 'borderRadius', scale: 'radii' },
})

// A circle stays a circle - 50% always wins, even over an explicit borderRadius. Composed last of the radius rules.
const circularStyle = ({ variant }: SkeletonStyleProps) =>
  variant === 'circular' ? { borderRadius: '50%' } : {}

// The theme's fill of a placeholder, a neutral veil that shows on any surface it sits on (a page, a
// card, a dialog), whatever colour the theme's text is.
const baseStyle = ({ theme }: SkeletonStyleProps) => ({
  display: 'block',
  backgroundColor: theme.skeleton.base,
})

// Number → px (the engine's default); string → raw. Empty text skeletons get a line's height via the nbsp trick.
const dimensionStyle = ({ width, height, variant }: SkeletonStyleProps) => ({
  width,
  height: height ?? (variant === 'text' ? 'auto' : undefined),
  ...(variant === 'text' && height === undefined
    ? { '&:empty::before': { content: String.raw`"\00a0"` } }
    : {}),
})

const animationStyle = ({ animation, theme }: SkeletonStyleProps) => {
  if (animation === 'pulse') {
    return skeletonPulse
  }
  if (animation === 'wave') {
    // The gradient is anchored to the viewport (background-attachment: fixed), so one
    // shimmer band sweeps across the whole page. Each skeleton reveals the slice under
    // it, keeping wide and narrow skeletons visually in sync regardless of their size.
    return {
      backgroundImage: `linear-gradient(90deg, transparent, ${theme.skeleton.highlight}, transparent)`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: '50vw 100%',
      backgroundAttachment: 'fixed',
      ...motionAnimation({
        keyframes: wave,
        duration: 1600,
        easing: 'linear',
        iterations: 'infinite',
        reduce: 'none',
      }),
    }
  }
  return {}
}

/** With reduced motion asked for, nothing moves. */
export const skeletonReducedMotion = {
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const

/** The radius of the shapes, in the order they are written: the variant's, the prop's, a circle's. */
export const skeletonShapeStyles = [shapeVariants, radiusSystem, circularStyle] as const

/** The styles of the root, in the order they are written. */
export const skeletonStyles = [
  baseStyle,
  ...skeletonShapeStyles,
  animationStyle,
  dimensionStyle,
  skeletonReducedMotion,
] as const

/** The hidden content: it sizes the skeleton to the children and keeps them invisible. */
export const skeletonContentStyles = { visibility: 'hidden', display: 'block' } as const

/** The width of a skeleton: the one given, else its content's, when it has one. */
export const skeletonWidth = (width: number | string | undefined, hasChildren: boolean) =>
  width ?? (hasChildren ? 'fit-content' : undefined)

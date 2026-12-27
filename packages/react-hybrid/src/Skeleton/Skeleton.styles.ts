import type {
  SkeletonAnimation,
  SkeletonRadius,
  SkeletonVariant,
} from '@gild-ui/shared/props/Skeleton'
import { skeletonMirroredSweepSteps, skeletonSweepSteps } from '@gild-ui/shared/styles/Skeleton'
import { byLeftSide } from '../base/leftSide'
import {
  animation as motionAnimation,
  at,
  keyframes,
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { splitLengths } from '../style/lengths'

// Opacity fade - size-independent, so every skeleton on the page reads identically.
const pulse = keyframes({
  '0%': { opacity: 1 },
  '50%': { opacity: 0.4 },
  '100%': { opacity: 1 },
})

// The web's wave sweeps the band across the viewport, not the element: see `animationStyle`.
const wave = keyframes({
  from: { backgroundPositionX: '100vw' },
  to: { backgroundPositionX: '-100vw' },
})

// A phone's wave: a band that sweeps across the skeleton by a transform alone, from the right where the
// platform lays its `left` out from the right.
const sweep = keyframes(skeletonSweepSteps)
const mirroredSweep = keyframes(skeletonMirroredSweepSteps)

/** What the styles of the root read. */
export interface SkeletonStyleProps {
  variant?: SkeletonVariant
  borderRadius?: SkeletonRadius
  animation?: SkeletonAnimation
  width?: number | string
  height?: number | string
  /** Whether it holds a content, which sizes it. */
  hasChildren?: boolean
}

type SkeletonStyle = SharedStyleFunction<StyleTheme, SkeletonStyleProps>

/**
 * The animations are styles of the props: naming a motion key in a style of the component lets a phone's
 * binding make its view an animated one from the first render.
 */
export const skeletonMotion: SharedStyleObject = {
  native: transition({ property: 'none', duration: 0 }),
}

/** With reduced motion asked for, nothing moves on the web; a phone's motion driver stops by itself. */
export const skeletonReducedMotion: SharedStyleObject = {
  web: at('@media (prefers-reduced-motion: reduce)', { animation: 'none' }),
}

// The theme's fill of a placeholder, a neutral veil that shows on any surface, whatever colour the
// theme's text is. On a phone it clips the band of the wave.
const baseStyle: SkeletonStyle = ({ theme }) => ({
  backgroundColor: theme.skeleton.base,
  web: { display: 'block' },
  native: { overflow: 'hidden' },
})

// The radius of the variant (`text` the theme's `sm`, `rectangular` its `sq`), or of `borderRadius`; a
// circle stays a circle, whatever `borderRadius` says.
const shapeStyle: SkeletonStyle = ({ variant, borderRadius, theme }) =>
  variant === 'circular'
    ? { borderRadius: '50%' }
    : { borderRadius: theme.radii[borderRadius ?? (variant === 'text' ? 'sm' : 'sq')] }

const animationStyle: SkeletonStyle = ({ animation, theme }) => {
  if (animation === 'pulse')
    return motionAnimation({
      keyframes: pulse,
      duration: 2000,
      easing: 'ease-in-out',
      iterations: 'infinite',
      reduce: 'none',
    })
  if (animation === 'wave')
    // The gradient is anchored to the viewport (background-attachment: fixed), so one shimmer band
    // sweeps across the whole page, each skeleton showing the slice under it. A phone has no such
    // background: its band is an element (`skeletonWaveStyles`).
    return {
      web: {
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
      },
    }
  return null
}

// The size given, a key not given left out (on a phone an undefined value replaces an earlier one); a
// text one line high; with a content and no width, the width of the content.
const dimensionStyle: SkeletonStyle = ({ width, height, variant, hasChildren }) => {
  const { shared, web } = splitLengths({ width, height })
  const isContentWide = width === undefined && hasChildren
  return {
    ...shared,
    ...(height === undefined && variant === 'text' && { height: 'auto' }),
    web: { ...web, ...(isContentWide && { width: 'fit-content' }) },
    ...(isContentWide && { native: { alignSelf: 'flex-start' } }),
  }
}

/** The styles of the root, in the order they are written. */
export const skeletonStyles = [
  skeletonMotion,
  baseStyle,
  shapeStyle,
  animationStyle,
  dimensionStyle,
  skeletonReducedMotion,
] as const

/** The content: it sizes the skeleton and is not seen. */
export const skeletonContentStyles: SharedStyleObject = {
  web: { visibility: 'hidden', display: 'block' },
  native: { opacity: 0 },
}

/** The empty line of a text skeleton: a space that gives it the height of a line, not seen. */
export const skeletonLineStyles: SharedStyleObject = { opacity: 0 }

/**
 * A phone's wave: a band half the skeleton wide, set at its left, that sweeps across it by a transform;
 * where the platform lays `left` out from the right, from the right. It is a row of slices of the
 * theme's highlight (`skeletonWaveSliceStyles`), clear at its edges as the web's gradient is.
 */
export const skeletonWaveStyles: SharedStyleFunction<StyleTheme, object> = () => ({
  web: { display: 'none' },
  native: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '50%',
    flexDirection: 'row',
    ...motionAnimation({
      keyframes: byLeftSide(sweep, mirroredSweep),
      duration: 1600,
      easing: 'linear',
      iterations: 'infinite',
      reduce: 'none',
    }),
  },
})

/** What a slice of the band reads: how opaque its highlight is. */
export interface SkeletonWaveSliceStyleProps {
  strength: number
}

/** A slice of a phone's band: an equal share of it, in the theme's highlight, as opaque as it is strong. */
export const skeletonWaveSliceStyles: SharedStyleFunction<
  StyleTheme,
  SkeletonWaveSliceStyleProps
> = ({ theme, strength }) => ({
  flexGrow: 1,
  flexShrink: 1,
  flexBasis: 0,
  backgroundColor: theme.skeleton.highlight,
  opacity: strength,
})

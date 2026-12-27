import { keyframes, type AnyLiveValue } from '@umber-style/core'
import { animation, transition } from '@umber-style/motion'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { space, layout } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { clamp } from '@gild-ui/core/utils'
import type {
  LinearProgressColor,
  LinearProgressEasing,
  LinearProgressVariant,
} from '../props/LinearProgress'
import type { StyleTheme } from '../theme/themes'

export const linearProgressShouldForwardProp = createShouldForwardProp([
  ...props,
  'color',
  'variant',
  'thickness',
  'value',
  'buffer',
  'valueBuffer',
  'min',
  'max',
  'spinning',
  'easing',
  'disableTransition',
  'showTrack',
  'round',
])

export const LINEAR_PROGRESS_THICKNESS = 4

/**
 * What a bar shows for its props: whether it is determinate, buffered and spinning, and its value and
 * buffer as percentages of `max`, each clamped between `min` and `max`.
 */
export const linearProgressValues = ({
  variant,
  buffer,
  spinning,
  value,
  valueBuffer,
  min,
  max,
}: {
  variant: LinearProgressVariant
  buffer: boolean
  spinning: boolean
  value: number | undefined
  valueBuffer: number | undefined
  min: number
  max: number
}) => {
  const isDeterminate = variant === 'determinate'
  const normalizedValue = clamp(value ?? min, min, max)
  // Guard against max === 0, which would make the ratio NaN and break the transform.
  const toPercent = (n: number) => (max === 0 ? 0 : (n / max) * 100)
  return {
    isDeterminate,
    isBuffer: isDeterminate && buffer,
    isSpinning: isDeterminate && spinning,
    normalizedValue,
    valuePercent: toPercent(normalizedValue),
    bufferPercent: toPercent(clamp(valueBuffer ?? min, min, max)),
  }
}

/**
 * The transform that shows `percent` of a bar that is as wide as the track. `percent` is a live value
 * (a CSS variable that holds a percentage), so the transform is one class whatever the value is.
 */
export const linearProgressShift = (percent: AnyLiveValue) => ({
  transform: `translateX(calc(${percent} - 100%))`,
})

// The bars are as wide as the track and move by a transform alone, which the browser composites: no
// layout and no paint on a frame. A step that was `left: L; right: R` is `translateX((L - R) / 2)
// scaleX(1 - L - R)` about the middle of the bar: the same part of the track. Both change in step from
// one step to the next, so the sweep is the same too. With rtl(), the translation turns round, which
// mirrors it.

/** The steps of the bar of an indeterminate progress. */
export const linearProgressBarSteps = {
  '0%': { transform: 'translateX(-67.5%) scaleX(0.35)' }, // left: -35%; right: 100%
  '60%': { transform: 'translateX(95%) scaleX(0.9)' }, // left: 100%; right: -90%
  '100%': { transform: 'translateX(95%) scaleX(0.9)' },
}

/** The steps of the second bar of an indeterminate progress. */
export const linearProgressSecondaryBarSteps = {
  '0%': { transform: 'translateX(-150%) scaleX(2)' }, // left: -200%; right: 100%
  '60%': { transform: 'translateX(57.5%) scaleX(0.01)' }, // left: 107%; right: -8%
  '100%': { transform: 'translateX(57.5%) scaleX(0.01)' },
}

/**
 * The steps of the dotted edge of a buffer: the band of dots, 200px longer than the track, moves back by
 * 200px, twenty dots, so the dots run as its background once ran.
 */
export const linearProgressDotsSteps = {
  '0%': { opacity: 1, transform: 'translateX(0px)' },
  '60%': { opacity: 0, transform: 'translateX(0px)' },
  '100%': { opacity: 1, transform: 'translateX(-200px)' },
}

const indeterminateBar1 = keyframes(linearProgressBarSteps)

const indeterminateBar2 = keyframes(linearProgressSecondaryBarSteps)

const bufferDots = keyframes(linearProgressDotsSteps)

const travel = keyframes({
  '0%': { transform: 'translateX(0%)' },
  '100%': { transform: 'translateX(100%)' },
})

// --- The parts ----------------------------------------------------------------

/** The track behind the bars: the controls' track, as a Switch that is off, whatever the color. */
export const linearProgressTrackStyles = ({ theme }: { theme: StyleTheme }) => ({
  position: 'absolute' as const,
  inset: 0,
  backgroundColor: theme.control.track,
})

// Dotted leading edge for the buffer mode - replaces the solid track, in the controls' track too.
export const linearProgressDashStyles = ({ theme }: { theme: StyleTheme }) => ({
  position: 'absolute' as const,
  top: 0,
  bottom: 0,
  left: 0,
  // Past the end by the 200px its dots run back.
  right: '-200px',
  backgroundImage: `radial-gradient(${theme.control.track} 0%, ${theme.control.track} 16%, transparent 42%)`,
  backgroundSize: '10px 10px',
  backgroundPosition: '0 -23px',
  ...animation({
    keyframes: bufferDots,
    duration: 3000,
    easing: 'linear',
    iterations: 'infinite',
    reduce: 'none',
  }),
})

/** What the styles of a bar read. */
export interface LinearProgressBarStyleProps {
  variant?: LinearProgressVariant
  buffer?: boolean
  easing?: LinearProgressEasing
  /** The bar follows its value at once: no transition of the transform. */
  disableTransition?: boolean
}

/** The props of a bar that only its styles read. */
export const linearProgressBarShouldForwardProp = (prop: string) =>
  !['variant', 'buffer', 'easing', 'disableTransition'].includes(prop)

/** The transition of a bar's value, or none for a value that follows its props at once. */
const valueTransition = (easing: LinearProgressEasing, disableTransition?: boolean) =>
  disableTransition ? {} : transition({ property: 'transform', duration: 400, easing })

// Primary bar - animated for indeterminate/query, transform-driven for determinate.
export const linearProgressBarStyles = ({
  variant,
  easing = 'linear',
  disableTransition,
}: LinearProgressBarStyleProps) => ({
  position: 'absolute' as const,
  top: 0,
  bottom: 0,
  left: 0,
  width: '100%',
  backgroundColor: 'currentColor',
  ...(variant === 'determinate'
    ? valueTransition(easing, disableTransition)
    : animation({
        keyframes: indeterminateBar1,
        duration: 2100,
        easing: 'cubic-bezier(0.65, 0.815, 0.735, 0.395)',
        iterations: 'infinite',
        reduce: 'none',
      })),
})

// Wrap-around carrier for determinate + spinning. It holds two value-length
// segments one full track width apart; translating the carrier by 100% moves
// both, so the copy re-enters at the start exactly as the lead exits the end.
export const linearProgressTravelerStyles = ({
  easing = 'linear',
}: Pick<LinearProgressBarStyleProps, 'easing'>) => ({
  position: 'absolute' as const,
  inset: 0,
  ...animation({
    keyframes: travel,
    duration: 1400,
    easing,
    iterations: 'infinite',
    reduce: 'none',
  }),
})

/** The props of a segment that only its styles read. */
export const linearProgressSegmentShouldForwardProp = (prop: string) =>
  prop !== 'percent' && prop !== 'isCopy'

// A value-length segment of the spinning bar, and the copy of it one track width behind. The web gives
// the width as a live value (a CSS variable that holds the percentage), so it is one class whatever the
// value is; a phone gives the number.
export const linearProgressSegmentStyles = ({
  percent,
  isCopy,
}: {
  percent: number | AnyLiveValue
  isCopy?: boolean
}) => ({
  position: 'absolute' as const,
  top: 0,
  bottom: 0,
  left: isCopy ? '-100%' : 0,
  width: typeof percent === 'number' ? `${percent}%` : percent,
  backgroundColor: 'currentColor',
})

// Secondary bar - delayed animation for indeterminate/query, buffer amount in buffer mode.
export const linearProgressSecondaryBarStyles = ({
  buffer,
  easing = 'linear',
  disableTransition,
}: LinearProgressBarStyleProps) => ({
  position: 'absolute' as const,
  top: 0,
  bottom: 0,
  left: 0,
  width: '100%',
  backgroundColor: 'currentColor',
  ...(buffer
    ? { opacity: 0.4, ...valueTransition(easing, disableTransition) }
    : animation({
        keyframes: indeterminateBar2,
        duration: 2100,
        easing: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
        delay: 1150,
        iterations: 'infinite',
        reduce: 'none',
      })),
})

// --- The root -----------------------------------------------------------------

/** What the styles of the root read. */
interface LinearProgressStyleProps {
  color?: LinearProgressColor
  variant?: LinearProgressVariant
  thickness?: number | string
  round?: boolean
  theme: StyleTheme
}

const colorStyle = ({ color: colorProp, theme }: LinearProgressStyleProps) => {
  const color = colorProp ?? themeDefault(theme, 'color', 'primary')
  if (color === 'inherit') return {}
  return { color: theme.palette[color].main }
}

const baseStyle = {
  display: 'block',
  position: 'relative' as const,
  overflow: 'hidden',
  width: '100%',
}

const thicknessStyle = ({ thickness = LINEAR_PROGRESS_THICKNESS }: LinearProgressStyleProps) => ({
  height: thickness,
})

// Query renders the indeterminate animation reversed by flipping the whole bar.
const directionStyle = ({ variant = 'indeterminate' }: LinearProgressStyleProps) =>
  variant === 'query' ? { transform: 'rotate(180deg)' } : {}

// Pill corners - same literal Button uses for its pill shape. overflow:hidden
// on the root clips the bars to the radius.
const roundStyle = ({ round }: LinearProgressStyleProps) =>
  round ? { borderRadius: '9999px' } : {}

/** The styles of the root, in the order they are written. */
export const linearProgressStyles = [
  baseStyle,
  thicknessStyle,
  colorStyle,
  directionStyle,
  roundStyle,
] as const

/** The style props of the root, in the order they are written. */
export const linearProgressSystemProps = [space, layout]

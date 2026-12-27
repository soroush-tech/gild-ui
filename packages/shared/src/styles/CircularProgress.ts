import { keyframes, type AnyLiveValue } from '@umber-style/core'
import { animation, transition } from '@umber-style/motion'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { space, layout } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { clamp } from '@gild-ui/core/utils'
import type {
  CircularProgressColor,
  CircularProgressEasing,
  CircularProgressVariant,
} from '../props/CircularProgress'
import type { StyleTheme } from '../theme/themes'

export const circularProgressShouldForwardProp = createShouldForwardProp([
  ...props,
  'color',
  'size',
  'thickness',
  'variant',
  'disableShrink',
  'value',
  'min',
  'max',
  'spinning',
  'easing',
  'disableTransition',
  'showTrack',
])

/** The side of the square the ring is drawn in, in user units. */
export const CIRCULAR_PROGRESS_VIEWBOX = 44
export const CIRCULAR_PROGRESS_SIZE = 40
export const CIRCULAR_PROGRESS_THICKNESS = 3.6

/**
 * The ring of a value: its radius, its length and how much of it is not drawn, from the thickness of
 * the stroke and the value clamped between `min` and `max`.
 */
export const circularProgressGeometry = ({
  thickness,
  value,
  min,
  max,
}: {
  thickness: number
  value: number | undefined
  min: number
  max: number
}) => {
  const r = (CIRCULAR_PROGRESS_VIEWBOX - thickness * 2) / 2
  const circumference = 2 * Math.PI * r
  const normalizedValue = clamp(value ?? min, min, max)
  return { r, circumference, dashOffset: circumference * (1 - normalizedValue / max) }
}

const rotate = keyframes({
  '0%': { transform: 'rotate(0deg)' },
  '100%': { transform: 'rotate(360deg)' },
})

const dash = keyframes({
  '0%': { strokeDasharray: '1px, 200px', strokeDashoffset: '0px' },
  '50%': { strokeDasharray: '100px, 200px', strokeDashoffset: '-15px' },
  '100%': { strokeDasharray: '100px, 200px', strokeDashoffset: '-125px' },
})

// --- The parts ----------------------------------------------------------------

/** The full ring behind the arc: the controls' track, as a Switch that is off, whatever the color. */
export const circularProgressTrackStyles = ({ theme }: { theme: StyleTheme }) => ({
  fill: 'none',
  stroke: theme.control.track,
})

/** What the styles of the arc read. */
export interface CircularProgressCircleStyleProps {
  variant?: CircularProgressVariant
  disableShrink?: boolean
  easing?: CircularProgressEasing
  /** The arc follows its value at once: no transition of the offset. */
  disableTransition?: boolean
  circumference: number
  /**
   * Where the arc ends: a live value (a CSS variable that holds the length in pixels), so the arc is one
   * class whatever the value is.
   */
  dashOffset: AnyLiveValue
}

/** The props of the arc that only its styles read. */
export const circularProgressCircleShouldForwardProp = (prop: string) =>
  ![
    'variant',
    'disableShrink',
    'circumference',
    'dashOffset',
    'easing',
    'disableTransition',
  ].includes(prop)

/** The arc: a dash that grows and shrinks, or the length of the value. */
export const circularProgressCircleStyles = ({
  variant,
  disableShrink,
  circumference,
  dashOffset,
  easing,
  disableTransition,
}: CircularProgressCircleStyleProps) => ({
  fill: 'none',
  stroke: 'currentColor',
  ...(variant === 'indeterminate'
    ? {
        strokeDasharray: '80px, 200px',
        strokeDashoffset: '0px',
        ...(!disableShrink &&
          animation({
            keyframes: dash,
            duration: 1400,
            easing: 'ease-in-out',
            iterations: 'infinite',
            reduce: 'none',
          })),
      }
    : {
        strokeDasharray: `${circumference}px`,
        strokeDashoffset: dashOffset,
        ...(!disableTransition &&
          transition({ property: 'stroke-dashoffset', duration: 300, easing })),
      }),
})

// --- The root -----------------------------------------------------------------

/** What the styles of the root read. */
interface CircularProgressStyleProps {
  color?: CircularProgressColor
  size?: number | string
  variant?: CircularProgressVariant
  spinning?: boolean
  easing?: CircularProgressEasing
  theme: StyleTheme
}

const colorStyle = ({ color: colorProp, theme }: CircularProgressStyleProps) => {
  const color = colorProp ?? themeDefault(theme, 'color', 'primary')
  if (color === 'inherit') return {}
  return { color: theme.palette[color].main }
}

const sizeStyle = ({ size = CIRCULAR_PROGRESS_SIZE }: CircularProgressStyleProps) => ({
  display: 'inline-flex',
  width: size,
  height: size,
  flexShrink: 0,
  verticalAlign: 'middle',
})

/** The turn: for an indeterminate ring, or a determinate one that is `spinning`. */
export const circularProgressRotation = ({
  variant = 'indeterminate',
  spinning,
  easing = 'linear',
}: Omit<CircularProgressStyleProps, 'theme'>) =>
  variant === 'indeterminate' || spinning
    ? animation({
        keyframes: rotate,
        duration: 1400,
        easing,
        iterations: 'infinite',
        reduce: 'none',
      })
    : {}

/** The styles of the root, in the order they are written. */
export const circularProgressStyles = [colorStyle, sizeStyle, circularProgressRotation] as const

// layout's `size` shorthand would write a width and a height of its own: the root's `size` is its own.
// The key is left out, not set to undefined: on a phone an undefined value replaces an earlier one.
const safeLayout = ({ size: _size, ...props }: Record<string, unknown>) => layout(props)

/** The style props of the root, in the order they are written. */
export const circularProgressSystemProps = [space, safeLayout]

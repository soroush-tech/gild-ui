import { themeDefault } from '@gild-ui/core/theme'
import type {
  CircularProgressColor,
  CircularProgressEasing,
  CircularProgressVariant,
} from '@gild-ui/shared/props/CircularProgress'
import {
  CIRCULAR_PROGRESS_SIZE,
  type CircularProgressCircleStyleProps,
} from '@gild-ui/shared/styles/CircularProgress'
import type { LiveNumber } from '../base'
import {
  animation,
  keyframes,
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { splitLengths } from '../style/lengths'

const rotate = keyframes({
  '0%': { transform: 'rotate(0deg)' },
  '100%': { transform: 'rotate(360deg)' },
})

// The arc grows and shrinks on the web: an animation of the drawing, which a phone's motion driver does
// not run.
const dash = keyframes({
  '0%': { strokeDasharray: '1px, 200px', strokeDashoffset: '0px' },
  '50%': { strokeDasharray: '100px, 200px', strokeDashoffset: '-15px' },
  '100%': { strokeDasharray: '100px, 200px', strokeDashoffset: '-125px' },
})

/** What the styles of the root read. */
export interface CircularProgressStyleProps {
  color?: CircularProgressColor
  size?: number | string
  variant?: CircularProgressVariant
  spinning?: boolean
  easing?: CircularProgressEasing
}

type RootStyle = SharedStyleFunction<StyleTheme, CircularProgressStyleProps>

/** The colour of the palette, as the CSS `color` its drawing's `currentColor` reads, on the web; `inherit` keeps the one around. */
const colorStyle: RootStyle = ({ color: colorProp, theme }) => {
  const color = colorProp ?? themeDefault(theme, 'color', 'primary')
  return color === 'inherit' ? null : { web: { color: theme.palette[color].main } }
}

/** A square of `size`, in a line of text on the web. */
const sizeStyle: RootStyle = ({ size = CIRCULAR_PROGRESS_SIZE }) => {
  const { shared, web } = splitLengths({ width: size, height: size })
  return {
    ...shared,
    flexShrink: 0,
    web: { display: 'inline-flex', verticalAlign: 'middle', ...web },
  }
}

/** The turn: for an indeterminate ring, or a determinate one that is `spinning`. */
const rotation: RootStyle = ({ variant = 'indeterminate', spinning, easing = 'linear' }) =>
  variant === 'indeterminate' || spinning
    ? animation({
        keyframes: rotate,
        duration: 1400,
        easing,
        iterations: 'infinite',
        reduce: 'none',
      })
    : null

// The turn is a style of the props: naming a motion key in a style of the component lets a phone's binding
// make the view an animated one from its first render.
const motion: SharedStyleObject = { native: transition({ property: 'none', duration: 0 }) }

/** The styles of the root, in the order they are written. */
export const circularProgressStyles = [motion, colorStyle, sizeStyle, rotation] as const

/**
 * The full ring behind the arc, in the controls' track, as a Switch that is off, whatever the colour: its
 * paint is given as attributes too, which a phone reads.
 */
export const circularProgressTrackStyles: SharedStyleFunction<StyleTheme, object> = ({
  theme,
}) => ({
  web: { fill: 'none', stroke: theme.control.track },
})

/** What the styles of the arc read: the offset a number in pixels, a live value on the web. */
type CircleStyleProps = Omit<CircularProgressCircleStyleProps, 'dashOffset'> & {
  dashOffset: LiveNumber
}

/**
 * The arc on the web: a dash that grows and shrinks, or the length of the value, eased to a new one (at
 * once with `disableTransition`); the offset reads a CSS variable, so the arc is one class whatever the
 * value is. A phone draws the dash and the length of its attributes, at once.
 */
export const circularProgressCircleStyles: SharedStyleFunction<StyleTheme, CircleStyleProps> = ({
  variant,
  disableShrink,
  circumference,
  dashOffset,
  easing,
  disableTransition,
}) => ({
  web: {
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
          strokeDashoffset: `calc(${dashOffset} * 1px)`,
          ...(!disableTransition &&
            transition({ property: 'stroke-dashoffset', duration: 300, easing })),
        }),
  },
})

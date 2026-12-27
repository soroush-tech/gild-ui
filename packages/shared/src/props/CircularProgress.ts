import type { SpaceProps, LayoutProps, PaddingProps } from '@soroush.tech/styled-system'
import type { ComponentConfig } from '../theme/themes'
import type { ButtonColor } from './Button'

export type CircularProgressVariant = 'indeterminate' | 'determinate'
export type CircularProgressColor = ButtonColor | 'inherit'
export type CircularProgressEasing = 'linear' | 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out'

/** CircularProgress's own props. Each platform adds the attributes of its element, `style` and `slotProps`. */
export interface CircularProgressOwnProps
  extends Omit<SpaceProps, keyof PaddingProps>, LayoutProps {
  /** Visual variant - looping animation or value-driven arc. Default: `'indeterminate'`. */
  variant?: CircularProgressVariant
  /** Stroke color - resolves to `theme.palette[color].main`; `'inherit'` uses `currentColor`. Default: 'primary', overridable via `theme.defaults.color`. */
  color?: CircularProgressColor
  /** Width and height. Number → px; string → raw CSS unit (e.g. `'3rem'`). Default: `40`. */
  size?: number | string
  /** SVG stroke width in viewBox user units. Default: `3.6`. */
  thickness?: number
  /** Progress value for the `'determinate'` variant. Clamped between `min` and `max`. */
  value?: number
  /** Minimum value for `'determinate'`. Default: `0`. */
  min?: number
  /** Maximum value for `'determinate'`. Default: `100`. */
  max?: number
  /** Disables the stroke shrink/expand animation (`'indeterminate'` only). */
  disableShrink?: boolean
  /** Applies the rotation animation to a `'determinate'` arc - arc length reflects `value` while the spinner still rotates. */
  spinning?: boolean
  /** Timing function for the rotation animation. Default: `'linear'`. */
  easing?: CircularProgressEasing
  /**
   * Shows a new `value` at once, with no transition: for a value that changes continuously (every
   * frame, or every few milliseconds), which would otherwise start the transition again on each change.
   * Default: `false`.
   */
  disableTransition?: boolean
  /** Renders a faint full-ring track behind the progress arc. Default: `false`. */
  showTrack?: boolean
}

/** The resolved props CircularProgress's styled elements receive - what `ownerState` exposes. */
export type CircularProgressOwnerState = Record<string, unknown>

/** The slots of CircularProgress a theme can style with `styleOverrides`. */
export type CircularProgressSlot = 'root' | 'track' | 'circle'

/** What `theme.components.CircularProgress` takes. */
export type CircularProgressThemeConfig = ComponentConfig<
  CircularProgressOwnerState,
  CircularProgressSlot
>

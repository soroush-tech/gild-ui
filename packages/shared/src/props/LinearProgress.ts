import type { SpaceProps, LayoutProps, PaddingProps } from '@soroush.tech/styled-system'
import type { ComponentConfig } from '../theme/themes'
import type { ButtonColor } from './Button'

export type LinearProgressVariant = 'indeterminate' | 'determinate' | 'query'
export type LinearProgressColor = ButtonColor | 'inherit'
export type LinearProgressEasing = 'linear' | 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out'

/** LinearProgress's own props. Each platform adds the attributes of its element, `style` and `slotProps`. */
export interface LinearProgressOwnProps extends Omit<SpaceProps, keyof PaddingProps>, LayoutProps {
  /** Visual variant - looping animation, value-driven bar, or reversed loop. Default: `'indeterminate'`. */
  variant?: LinearProgressVariant
  /** Bar color - resolves to `theme.palette[color].main`; `'inherit'` uses `currentColor`. Default: 'primary', overridable via `theme.defaults.color`. */
  color?: LinearProgressColor
  /** Bar height. Number → px; string → raw CSS unit (e.g. `'0.5rem'`). Default: `4`. */
  thickness?: number | string
  /** Progress value for the `'determinate'` variant. Clamped between `min` and `max`. */
  value?: number
  /** Renders a buffer bar driven by `valueBuffer` behind a `'determinate'` bar, with a dotted leading edge. */
  buffer?: boolean
  /** Buffer value when `buffer` is set. Clamped between `min` and `max`. */
  valueBuffer?: number
  /** Minimum value for `'determinate'`. Default: `0`. */
  min?: number
  /** Maximum value for `'determinate'`. Default: `100`. */
  max?: number
  /** Sends the value-length segment travelling along a `'determinate'` track, wrapping past the end back to the beginning. */
  spinning?: boolean
  /** Timing function for the value transition and the `spinning` glint. Default: `'linear'`. */
  easing?: LinearProgressEasing
  /**
   * Shows a new `value` (and `valueBuffer`) at once, with no transition: for a value that changes
   * continuously (every frame, or every few milliseconds), which would otherwise start the transition
   * again on each change. Default: `false`.
   */
  disableTransition?: boolean
  /** Renders the faint track behind the bars (dotted edge when `buffer` is set). Default: `true`. */
  showTrack?: boolean
  /** Rounds the bar's corners into a pill shape. Default: `false`. */
  round?: boolean
}

/** The resolved props LinearProgress's styled elements receive - what `ownerState` exposes. */
export type LinearProgressOwnerState = Record<string, unknown>

/** The slots of LinearProgress a theme can style with `styleOverrides`. */
export type LinearProgressSlot =
  | 'root'
  | 'track'
  | 'dash'
  | 'bar'
  | 'traveler'
  | 'segment'
  | 'secondaryBar'

/** What `theme.components.LinearProgress` takes. */
export type LinearProgressThemeConfig = ComponentConfig<
  LinearProgressOwnerState,
  LinearProgressSlot
>

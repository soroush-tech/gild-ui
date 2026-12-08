import type { ThemeBackground, ThemeRadii, ThemeText, ThemeZOrder } from '@gild-ui/core/theme'
import type { Shape } from '@gild-ui/core/utils'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { PortalContainer } from './Portal'

/** Why a snackbar asks to close. */
export type SnackbarCloseReason = 'timeout' | 'clickaway' | 'escapeKeyDown'

/** Which corner of the window a snackbar sits in. */
export interface SnackbarAnchorOrigin {
  vertical: 'top' | 'bottom'
  /** `'start'` and `'end'` are the left and the right, and swap right to left. */
  horizontal: 'start' | 'center' | 'end'
}

/** The corner shapes of a snackbar. */
export type SnackbarShape = Shape

/**
 * Snackbar's own props. Each platform adds the message, the action and the content in its own form, the
 * close listener, the transition, `slotProps`, `style` and `className`.
 */
export interface SnackbarOwnProps {
  /**
   * Corner shape: `'square'` is 0, `'pill'` a full round, `'rounded'` the radius of `borderRadius`.
   * Default: `'rounded'`.
   */
  shape?: SnackbarShape
  /** The radius of a `'rounded'` snackbar, resolves against `theme.radii`. Default: `theme.defaults.surfaceRadius`, else square. Other shapes ignore it. */
  borderRadius?: keyof Theme['radii']
  /** Background, resolves against `theme.background`. Default: `'modal'`. */
  bg?: keyof Theme['background']
  /** Text color, resolves against `theme.text`. Default: `theme.defaults.textColor`, else `'initial'`. */
  textColor?: keyof Theme['text']
  /** Whether it is shown. Controlled with `onClose`. */
  isOpen?: boolean
  /** Whether it is shown at first, when uncontrolled. Default: `false`. */
  defaultOpen?: boolean
  /** How long it stays, in milliseconds. Without it, it stays until it is closed. */
  autoHideDuration?: number
  /** How long it stays once the pointer or focus has left it. Default: half of `autoHideDuration`. */
  resumeHideDuration?: number
  /** Which corner of the window it sits in. Default: `{ vertical: 'bottom', horizontal: 'start' }`. */
  anchorOrigin?: SnackbarAnchorOrigin
  /** Stacking layer from `theme.zOrder`. Default: `'snackbar'`. */
  layer?: keyof Theme['zOrder']
  /** Portal target. Default: `document.body`. */
  container?: PortalContainer
}

/** The corner shapes of a control or a surface. */
type ShapeKey = 'square' | 'rounded' | 'pill'

/** The defaults a theme may set for every `Snackbar`. */
export interface SnackbarOwnerState {
  anchorOrigin?: {
    vertical: 'top' | 'bottom'
    horizontal: 'start' | 'center' | 'end'
  }
  autoHideDuration?: number
  resumeHideDuration?: number
  layer?: keyof ThemeZOrder
  shape?: ShapeKey
  borderRadius?: keyof ThemeRadii
  bg?: keyof ThemeBackground
  textColor?: keyof ThemeText
}

/** The slots of Snackbar a theme can style with `styleOverrides`. */
export type SnackbarSlot = 'root' | 'content' | 'message' | 'action'

/** What `theme.components.Snackbar` takes. */
export type SnackbarThemeConfig = ComponentConfig<SnackbarOwnerState, SnackbarSlot>

import type {
  SpaceProps,
  LayoutProps,
  BorderProps,
  TypographyProps,
} from '@soroush.tech/styled-system'
import type { PaletteColor, ThemeColor } from '@gild-ui/core/theme'
import type { ComponentConfig } from '../theme/themes'

/**
 * Press feedback: `none` leaves the wrapped content untouched, `opacity` dims it
 * while held, `highlight` tints the surface behind it while held.
 */
export type PressableFeedback = 'none' | 'opacity' | 'highlight'
export type PressableColor = PaletteColor

/**
 * Pressable's own props. Each platform adds the attributes and listeners of its element, `as` (the
 * element to render) and `style`.
 */
export interface PressableOwnProps extends SpaceProps, LayoutProps, BorderProps, TypographyProps {
  /** Feedback shown while pressed. Default: `'none'`, overridable via `theme.components.Pressable.defaultProps`. */
  feedback?: PressableFeedback
  /** Palette the `highlight` tint derives from - maps to `theme.palette[color]`. Default: `'primary'`, overridable via `theme.defaults.color`. */
  color?: PressableColor
  /** Opacity held content fades to under `feedback="opacity"`. Default: `0.7`. */
  activeOpacity?: number
  /** The URL to link to. If defined and `as` is unset, an `a` element is used. */
  href?: string
  /** Anchor `target` - only meaningful when `href` is set. */
  target?: string
  /** Anchor `rel` - only meaningful when `href` is set. */
  rel?: string
}

/**
 * Pressable's resolved props / theme-settable defaults. Only the three keys it
 * actually resolves through `useDefaultProps` - the disabled state reaches the
 * styled root as `isDisabled` and is never read from here, so exposing it would
 * promise theme authors an override that does nothing.
 */
export interface PressableOwnerState {
  feedback?: PressableFeedback
  color?: ThemeColor
  /** Opacity held content fades to under `feedback: 'opacity'`. */
  activeOpacity?: number
}

/** The slots of Pressable a theme can style with `styleOverrides`. */
export type PressableSlot = 'root'

/** What `theme.components.Pressable` takes. */
export type PressableThemeConfig = ComponentConfig<PressableOwnerState, PressableSlot>

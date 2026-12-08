import type { ComponentConfig, Theme } from '../theme/themes'
import type { FlexOwnProps } from './Flex'

/** Valid values for the color prop - derived from theme.background keys. */
export type AppBarColor = keyof Theme['background']

export type AppBarPosition = 'absolute' | 'fixed' | 'relative' | 'static' | 'sticky'

/** Padding preset from theme.sizes. Default: 'md', overridable via `theme.defaults.size`. */
export type AppBarSize = keyof Theme['sizes']

/** AppBar's own props: Flex's but `position` and `bg`, and its bar. Each platform adds its element's attributes and `style`. */
export interface AppBarOwnProps extends Omit<FlexOwnProps, 'position' | 'bg'> {
  /** Resolves against theme.background - sets the AppBar background color. */
  color?: AppBarColor
  /** CSS position value for layout placement. Default: browser default (static). */
  position?: AppBarPosition
  /** Box-shadow elevation (index into theme.shadows, 0-24). Default: `4`; use `0` for no shadow. */
  elevation?: number
  /** Padding preset from theme.sizes. Default: 'md', overridable via `theme.defaults.size`. */
  size?: AppBarSize
  /** Applies backdrop-filter: blur(theme.blur) + webkit prefix for frosted-glass effect. */
  blur?: boolean
}

/** The resolved props AppBar's styled elements receive - what `ownerState` exposes. */
export type AppBarOwnerState = Record<string, unknown>

/** The slots of AppBar a theme can style with `styleOverrides`. */
export type AppBarSlot = 'root'

/** What `theme.components.AppBar` takes. */
export type AppBarThemeConfig = ComponentConfig<AppBarOwnerState, AppBarSlot>

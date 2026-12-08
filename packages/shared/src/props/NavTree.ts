import type { ComponentConfig, Theme } from '../theme/themes'

/** A palette color of the theme: the current page's pill, a hovered link and the focus ring. */
export type NavTreeColor = keyof Theme['palette']

/** NavTree's own props. Each platform adds the props of `Flex` and the content. */
export interface NavTreeOwnProps {
  /** Palette color of the current page's pill, a hovered link and the focus ring - resolves to `theme.palette`. Default: `'primary'`. */
  color?: NavTreeColor
}

/** What a `NavGroup` and a `NavLink` read from the `NavTree` they sit in. */
export interface NavTreeContextValue {
  /** The palette color of the current page's pill, a hover and the focus ring. */
  color: NavTreeColor
}

/** The resolved props NavTree's styled elements receive - what `ownerState` exposes. */
export type NavTreeOwnerState = Record<string, unknown>

/** The slots of NavTree a theme can style with `styleOverrides`. */
export type NavTreeSlot = 'root'

/** What `theme.components.NavTree` takes. */
export type NavTreeThemeConfig = ComponentConfig<NavTreeOwnerState, NavTreeSlot>

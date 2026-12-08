import type { LayoutProps, SpaceProps } from '@soroush.tech/styled-system'
import type { ThemeText, ThemeColor, ThemeSize } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { MenuItemValue } from './MenuItem'

export type { MenuItemValue } from './MenuItem'

/**
 * MenuList's own props: its rows' look, and its space and layout props. Each platform adds the rows,
 * the select and key callbacks, `id`, its name, `style` and `className`.
 */
export interface MenuListOwnProps extends SpaceProps, LayoutProps {
  /** Carry the arrow keys past the last row to the first, and back. Default: `true`. */
  shouldWrap?: boolean
  /** Focus the selected row, or the first enabled one, on mount. Default: `false`. */
  shouldAutoFocus?: boolean
  /** Accent color for every row - resolves to `theme.palette[color]`. A row's own value wins. */
  color?: keyof Theme['palette']
  /** Base text color for every row - resolves against `theme.text`. A row's own value wins. */
  textColor?: keyof Theme['text']
  /** Density token for every row - resolves against `theme.sizes`. A row's own value wins. */
  size?: keyof Theme['sizes']
  /** Compact vertical padding for every row. */
  dense?: boolean
}

/** What a row reads from the list it sits in; `Event` is the platform's event. */
export interface MenuListContextValue<Event = unknown> {
  /** Fired when a row is chosen, with its `value` when it has one. */
  onActivate: (value: MenuItemValue | undefined, event: Event) => void
  color?: keyof Theme['palette']
  textColor?: keyof Theme['text']
  size?: keyof Theme['sizes']
  dense?: boolean
}

/** The defaults a theme may set for every `MenuList` - and so for its rows. */
export interface MenuListOwnerState {
  color?: ThemeColor
  textColor?: keyof ThemeText
  size?: ThemeSize
  dense?: boolean
  shouldWrap?: boolean
}

/** The slots of MenuList a theme can style with `styleOverrides`. */
export type MenuListSlot = 'root'

/** What `theme.components.MenuList` takes. */
export type MenuListThemeConfig = ComponentConfig<MenuListOwnerState, MenuListSlot>

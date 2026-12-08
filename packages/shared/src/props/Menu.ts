import type {
  ThemeRadii,
  ThemeText,
  ThemeZOrder,
  ThemeColor,
  ThemeSize,
  ThemeSpaceKey,
} from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { PaperElevation } from './Paper'

export type { MenuItemValue } from './MenuItem'

/** Which edge of its trigger a menu lines up with: the start edge, or the end edge. */
export type MenuAlign = 'start' | 'end'

/** Where a list opens: under its trigger, or beside its row (a submenu). */
export type MenuPlacement = 'below' | 'beside'

/** Why a menu closed: Escape, a chosen row, its trigger pressed again, or focus leaving it. */
export type MenuCloseReason = 'escapeKey' | 'select' | 'triggerClick' | 'blur'

/** A step a menu bar takes from this menu to the previous (`-1`) or next (`1`) one. */
export type MenuStep = -1 | 1

/**
 * What a menu and a context menu share: the surface of the list and the look of its rows. Each
 * platform adds the rows, the empty label, the callbacks, the name, `id`, `style`, `className` and
 * `slotProps`.
 */
export interface MenuSurfaceOwnProps {
  /** The least room between the list and the window's edge - a `theme.space` key. Default: `2`. */
  marginThreshold?: keyof Theme['space']
  /** Shadow depth of the surface. Default: `8`. */
  elevation?: PaperElevation
  /** Corner radius of the list, resolves against `theme.radii`. Default: `theme.defaults.surfaceRadius`, else square. */
  borderRadius?: keyof Theme['radii']
  /** Stacking layer from `theme.zOrder`. Default: `'modal'`. */
  layer?: keyof Theme['zOrder']
  /** Accent color for every row - resolves to `theme.palette[color]`. */
  color?: keyof Theme['palette']
  /** Base text color for every row - resolves against `theme.text`. */
  textColor?: keyof Theme['text']
  /** Density token for every row - resolves against `theme.sizes`. */
  size?: keyof Theme['sizes']
  /** Compact vertical padding for every row. */
  dense?: boolean
}

/** Menu's own props. Each platform adds the trigger (an element, or a slot) and the rest. */
export interface MenuOwnProps extends MenuSurfaceOwnProps {
  /** Controlled open state. When set, the menu never opens or closes on its own - it asks through `onOpen` / `onClose`. */
  isOpen?: boolean
  /** Uncontrolled initial open state. Default: `false`. */
  defaultOpen?: boolean
  /** Which edge of the trigger the list lines up with. Mirrored in right-to-left pages. Default: `'start'`. */
  align?: MenuAlign
}

/** How a menu's lists are placed and drawn - a submenu opens the way its menu does. */
export interface MenuContextValue<ListProps = unknown> {
  align: MenuAlign
  /** The least room to the window's edge, in pixels. */
  margin: number
  elevation: PaperElevation
  layer: keyof Theme['zOrder']
  /** The menu's `slotProps.list`: what every list of the menu, a submenu's too, is given. */
  listProps?: ListProps
}

/** The defaults a theme may set for every `Menu`. */
export interface MenuOwnerState {
  align?: 'start' | 'end'
  borderRadius?: keyof ThemeRadii
  marginThreshold?: ThemeSpaceKey
  elevation?: PaperElevation
  layer?: keyof ThemeZOrder
  color?: ThemeColor
  textColor?: keyof ThemeText
  size?: ThemeSize
  dense?: boolean
}

/** The slots of Menu a theme can style with `styleOverrides`. */
export type MenuSlot = 'root' | 'paper' | 'list'

/** What `theme.components.Menu` takes. */
export type MenuThemeConfig = ComponentConfig<MenuOwnerState, MenuSlot>

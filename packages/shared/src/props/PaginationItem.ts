import type { PaletteColor } from '@gild-ui/core/theme'
import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'

/** What an item of a pagination is: a page, a control that moves, or an ellipsis. */
export type PaginationItemType =
  | 'page'
  | 'first'
  | 'previous'
  | 'next'
  | 'last'
  | 'start-ellipsis'
  | 'end-ellipsis'

export type PaginationItemColor = PaletteColor
export type PaginationItemVariant = 'text' | 'outlined'
export type PaginationItemShape = 'circular' | 'rounded'
export type PaginationItemSize = keyof Theme['sizes']

/**
 * PaginationItem's own props. Each platform adds the attributes of its element, `as`, `style`,
 * `slotProps` and the page it shows (`page`).
 */
export interface PaginationItemOwnProps extends SpaceProps {
  /** What the item renders - a page number, a nav control, or a non-interactive ellipsis. */
  type?: PaginationItemType
  /** Active styling for the current page. Default: `false`. */
  isSelected?: boolean
  /** Selected-state color - resolves against `theme.palette`. Default: 'primary', overridable via `theme.defaults.color`. */
  color?: PaginationItemColor
  /** `text` - no border, `outlined` - stroked. Default: `'text'`. */
  variant?: PaginationItemVariant
  /** Corner shape. Default: `'circular'`. */
  shape?: PaginationItemShape
  /** Item dimensions and font size - resolves against `theme.sizes`. Default: 'md', overridable via `theme.defaults.size`. */
  size?: PaginationItemSize
  disabled?: boolean
}

/** The resolved props PaginationItem's styled elements receive - what `ownerState` exposes. */
export type PaginationItemOwnerState = Record<string, unknown>

/** The slots of PaginationItem a theme can style with `styleOverrides`. */
export type PaginationItemSlot = 'root' | 'ellipsis'

/** What `theme.components.PaginationItem` takes. */
export type PaginationItemThemeConfig = ComponentConfig<
  PaginationItemOwnerState,
  PaginationItemSlot
>

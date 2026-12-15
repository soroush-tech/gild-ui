import type { VNodeChild } from 'vue'
import type { MenuItemRole } from '@gild-ui/shared/props/MenuItem'
import type { MenuItemValue } from '@gild-ui/shared/props/MenuList'

/** A menu row as data - what a `MenuItem` takes, with its label as `label`. */
export interface MenuItemRowData {
  value?: MenuItemValue
  label: VNodeChild
  role?: MenuItemRole
  selected?: boolean
  disabled?: boolean
  startIcon?: VNodeChild
  shortcut?: VNodeChild
  note?: string
  onClick?: (event: Event) => void
  /** The rows of this row's submenu; `null` or `[]` is an empty one. */
  submenu?: MenuItemData[] | null
  emptyLabel?: VNodeChild
}

/** A divider between groups of rows. */
export interface MenuDividerData {
  type: 'divider'
}

export type MenuItemData = MenuItemRowData | MenuDividerData

/** The props of `MenuItems`: the rows. */
export interface MenuItemsProps {
  items: readonly MenuItemData[]
}

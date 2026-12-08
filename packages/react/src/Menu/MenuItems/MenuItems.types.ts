import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import type { MenuItemValue } from '../MenuListContext'
import type { MenuItemRole } from '../../MenuItem/MenuItem.types'

/** A menu row as data - what a `MenuItem` takes, with its label as `label`. */
export interface MenuItemRowData {
  value?: MenuItemValue
  label: ReactNode
  role?: MenuItemRole
  selected?: boolean
  disabled?: boolean
  startIcon?: ReactNode
  shortcut?: ReactNode
  note?: string
  onClick?: (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => void
  /** The rows of this row's submenu; `null` or `[]` is an empty one. */
  submenu?: MenuItemData[] | null
  emptyLabel?: ReactNode
}

/** A divider between groups of rows. */
export interface MenuDividerData {
  type: 'divider'
}

export type MenuItemData = MenuItemRowData | MenuDividerData

export interface MenuItemsProps {
  items: readonly MenuItemData[]
}

'use client'

import { MenuDivider } from '../MenuDivider'
import { MenuItem } from '../../MenuItem'
import type { MenuDividerData, MenuItemData, MenuItemsProps } from './MenuItems.types'

export type {
  MenuDividerData,
  MenuItemData,
  MenuItemRowData,
  MenuItemsProps,
} from './MenuItems.types'

const isDivider = (item: MenuItemData): item is MenuDividerData =>
  'type' in item && item.type === 'divider'

/**
 * @description Menu rows from data: each entry a `MenuItem` (its label as `label`, its
 * submenu as more entries) or `{ type: 'divider' }`. It renders the same rows JSX children
 * would, so the two behave alike - inside a `MenuList`, a `Menu` or a `ContextMenu`.
 */
export function MenuItems({ items }: Readonly<MenuItemsProps>) {
  // A divider is keyed by its place among the dividers: adding or moving a row doesn't change it.
  let dividers = 0
  return items.map((item, index) => {
    if (isDivider(item)) {
      dividers += 1
      return <MenuDivider key={`divider-${dividers}`} />
    }
    const { label, submenu, ...row } = item
    // An empty submenu stays empty (`null`), so the row shows its `emptyLabel`.
    const submenuRows = submenu?.length ? <MenuItems items={submenu} /> : null
    return (
      <MenuItem
        key={item.value ?? `row-${index}`}
        {...row}
        submenu={submenu === undefined ? undefined : submenuRows}
      >
        {label}
      </MenuItem>
    )
  })
}

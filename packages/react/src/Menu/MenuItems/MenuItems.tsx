'use client'

import { MenuDivider } from '../MenuDivider'
import { MenuItem } from '#src/MenuItem'
import { menuRows } from '@gild-ui/shared/logic/MenuItems'
import type { MenuItemsProps } from '@gild-ui/react-core/Menu/MenuItems/MenuItems.types'

export type {
  MenuDividerData,
  MenuItemData,
  MenuItemRowData,
  MenuItemsProps,
} from '@gild-ui/react-core/Menu/MenuItems/MenuItems.types'

/**
 * @description Menu rows from data: each entry a `MenuItem` (its label as `label`, its
 * submenu as more entries) or `{ type: 'divider' }`. It renders the same rows JSX children
 * would, so the two behave alike - inside a `MenuList`, a `Menu` or a `ContextMenu`.
 */
export function MenuItems({ items }: Readonly<MenuItemsProps>) {
  return menuRows(items).map(({ key, row, label, submenu }) =>
    row === null ? (
      <MenuDivider key={key} />
    ) : (
      // An empty submenu is `null`, so the row shows its `emptyLabel`.
      <MenuItem key={key} {...row} submenu={submenu && <MenuItems items={submenu} />}>
        {label}
      </MenuItem>
    )
  )
}

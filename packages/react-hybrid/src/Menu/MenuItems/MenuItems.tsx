'use client'

import { menuRows } from '@gild-ui/shared/logic/MenuItems'
import { MenuItem } from '../../MenuItem/MenuItem'
import { MenuDivider } from '../MenuDivider/MenuDivider'
import type { MenuItemsProps } from '../../../../react/src/Menu/MenuItems/MenuItems.types'

/**
 * Menu rows from data: each entry a `MenuItem` (its label as `label`, its submenu as more entries) or
 * `{ type: 'divider' }`. It renders the same rows JSX children would, so the two behave alike - inside a
 * `MenuList`, a `Menu` or a `ContextMenu`. Its props are `@gild-ui/react`'s.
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

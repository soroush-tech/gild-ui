import { menuRows } from '@gild-ui/shared/logic/MenuItems'
import type { MenuItemsProps } from '@gild-ui/react-core/Menu/MenuItems/MenuItems.types'
import { MenuItem } from '../MenuItem/MenuItem.native'
import { MenuDivider } from './MenuDivider.native'

/**
 * @description Menu rows from data: each entry a `MenuItem` (its label as `label`, its submenu as
 * more entries) or `{ type: 'divider' }` - the rows the children would be.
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

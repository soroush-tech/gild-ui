import type {
  MenuDividerData,
  MenuItemData,
  MenuItemsProps,
} from '../../../react/src/Menu/MenuItems/MenuItems.types'
import { MenuItem } from '../MenuItem/MenuItem.native'
import { MenuDivider } from './MenuDivider.native'

const isDivider = (item: MenuItemData): item is MenuDividerData =>
  'type' in item && item.type === 'divider'

/**
 * @description Menu rows from data: each entry a `MenuItem` (its label as `label`, its submenu as
 * more entries) or `{ type: 'divider' }` - the rows the children would be.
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

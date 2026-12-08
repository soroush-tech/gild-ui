import { defineComponent, h, type PropType, type SlotsType, type VNode } from 'vue'
import { MenuItem } from '../MenuItem/MenuItem'
import { MenuDivider } from './MenuDivider'
import type { MenuDividerData, MenuItemData, MenuItemsProps } from './MenuItems.types'

const isDivider = (item: MenuItemData): item is MenuDividerData =>
  'type' in item && item.type === 'divider'

/** The rows of `items`: a `MenuItem` for each row, its submenu as more rows, and the dividers. */
function rowsOf(items: readonly MenuItemData[]): VNode[] {
  // A divider is keyed by its place among the dividers: adding or moving a row doesn't change it.
  let dividers = 0
  return items.map((item, index) => {
    if (isDivider(item)) {
      dividers += 1
      return h(MenuDivider, { key: `divider-${dividers}` })
    }
    const { label, submenu, startIcon, shortcut, emptyLabel, ...row } = item
    return h(
      MenuItem,
      {
        key: item.value ?? `row-${index}`,
        ...row,
        ...(typeof shortcut === 'string' && { shortcut }),
        ...(typeof emptyLabel === 'string' && { emptyLabel }),
      },
      {
        default: () => label,
        ...(startIcon !== undefined && { startIcon: () => startIcon }),
        ...(shortcut !== undefined && typeof shortcut !== 'string' && { shortcut: () => shortcut }),
        ...(emptyLabel !== undefined &&
          typeof emptyLabel !== 'string' && { emptyLabel: () => emptyLabel }),
        // An empty submenu stays empty, so the row shows its `emptyLabel`.
        ...(submenu !== undefined && { submenu: () => (submenu?.length ? rowsOf(submenu) : []) }),
      }
    )
  })
}

/**
 * @description Menu rows from data: each entry a `MenuItem` (its label as `label`, its submenu as more
 * entries) or `{ type: 'divider' }`. It renders the same rows the default slot would, so the two
 * behave alike - inside a `MenuList`, a `Menu` or a `ContextMenu`.
 */
export const MenuItems = defineComponent<
  MenuItemsProps,
  Record<never, never>,
  string,
  SlotsType<Record<never, never>>
>((props) => () => rowsOf(props.items), {
  name: 'MenuItems',
  props: { items: { type: Array as PropType<MenuItemsProps['items']>, required: true } },
  slots: {},
})

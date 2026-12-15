import type { MenuItemOwnProps, MenuItemSlot } from '@gild-ui/shared/props/MenuItem'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  MenuItemColor,
  MenuItemOwnerState,
  MenuItemRole,
  MenuItemSize,
  MenuItemSlot,
  MenuItemTextColor,
  MenuItemThemeConfig,
} from '@gild-ui/shared/props/MenuItem'

/**
 * The props of `MenuItem`: its own props, `as`, its shortcut and empty label as text, its id,
 * `style` and `slotProps`. The label is the default slot, and the icon, the shortcut, the submenu, the
 * empty label and the control beside the row are slots of those names; choosing a row is the `click`
 * event, and an option's choice the `select` event. Its other `data-*` and `aria-*` attributes go on
 * the row.
 */
export type MenuItemProps = MenuItemOwnProps & {
  /** The element used for the root node - a tag name or a component. Default: `'li'`. */
  as?: Tag
  /** Menu only: the row's keyboard shortcut as text, shown at its end and given to the row as `aria-keyshortcuts`. The `shortcut` slot takes anything else. */
  shortcut?: string
  /** Menu only: what a screen reader hears of the row's keys - the `aria-keyshortcuts` form, such as `Control+=` - where it differs from what `shortcut` shows (`Ctrl+=`). */
  'aria-keyshortcuts'?: string
  /** Menu only: shown as one disabled row in an empty submenu, as text; the `emptyLabel` slot takes anything else. */
  emptyLabel?: string
  id?: string
  /** Overrides the CSS of the row: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<MenuItemSlot>
  'data-testid'?: string
}

/**
 * The slots of the `MenuItem` component: the label; and in a menu the icon of its leading column, its
 * shortcut, the rows of the submenu it opens (a `submenu` slot that renders nothing is an empty
 * submenu - see `emptyLabel`), what an empty submenu says, and a control of its own beside the row.
 */
export interface MenuItemSlots {
  default?: Slot
  startIcon?: Slot
  shortcut?: Slot
  submenu?: Slot
  emptyLabel?: Slot
  secondaryAction?: Slot
}

/**
 * What a `MenuItem` emits: `click` when a menu row is chosen - by a click, Enter or Space - and
 * `select` with `value` when an option is chosen.
 */
export type MenuItemEmits = {
  click: (event: MouseEvent | KeyboardEvent) => true
  select: (value: string | number) => true
}

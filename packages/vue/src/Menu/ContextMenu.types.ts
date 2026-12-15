import type {
  ContextMenuOwnProps,
  ContextMenuSlot,
  MenuCloseReason,
} from '@gild-ui/shared/props/ContextMenu'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'
import type { MenuItemData } from './MenuItems.types'

export type {
  ContextMenuOwnerState,
  ContextMenuSlot,
  ContextMenuThemeConfig,
} from '@gild-ui/shared/props/ContextMenu'

/**
 * The props of `ContextMenu`: its own props, its rows as data, its empty label as text, its name and
 * the list's id, `style` and `slotProps`. The target and the rows are slots; `class` and `style` go
 * on the root, and `data-*` and `aria-*` attributes on the list.
 */
export type ContextMenuProps = ContextMenuOwnProps & {
  /** The rows as data, in place of the default slot. */
  items?: readonly MenuItemData[]
  /** Shown as one disabled row when the menu has no rows, as text; the `emptyLabel` slot takes anything else. */
  emptyLabel?: string
  /** Names the list. */
  'aria-label'?: string
  /** The id of the `role="menu"` list. Default: a generated one. */
  id?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is the box around the target, `paper` the surface of the list, `list` the `role="menu"` list - every submenu's too. The menu's own `role`, `id` and name win over `list`. */
  slotProps?: SlotProps<ContextMenuSlot>
  'data-testid'?: string
}

/**
 * The slots of the `ContextMenu` component: the element whose right-click opens it, its `MenuItem`
 * rows and `MenuDivider`s, and what an empty menu says.
 */
export interface ContextMenuSlots {
  target?: Slot
  default?: Slot
  emptyLabel?: Slot
}

/**
 * What a `ContextMenu` emits: `close` with the event and why, `update:isOpen` (with `false`) for
 * `v-model:isOpen`, `select` with a chosen row's `value`, and `keydown` with the keys of its lists
 * after it handled them.
 */
export type ContextMenuEmits = {
  close: (event: Event, reason: MenuCloseReason) => true
  'update:isOpen': (isOpen: boolean) => true
  select: (value: string | number) => true
  keydown: (event: KeyboardEvent) => true
}

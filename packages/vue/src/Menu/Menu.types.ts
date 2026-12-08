import type { MenuCloseReason, MenuOwnProps, MenuSlot, MenuStep } from '@gild-ui/shared/props/Menu'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'
import type { MenuItemData } from './MenuItems.types'

export type {
  MenuAlign,
  MenuCloseReason,
  MenuOwnerState,
  MenuSlot,
  MenuStep,
  MenuThemeConfig,
} from '@gild-ui/shared/props/Menu'

/**
 * The props of `Menu`: its own props, its rows as data, its empty label as text, its name and the
 * list's id, `style` and `slotProps`. The trigger and the rows are slots; `class` and `style` go on
 * the root, the box around the trigger, and `data-*` and `aria-*` attributes on the list.
 */
export type MenuProps = MenuOwnProps & {
  /** The rows as data, in place of the default slot. */
  items?: readonly MenuItemData[]
  /** Shown as one disabled row when the menu has no rows, as text; the `emptyLabel` slot takes anything else. Without either, the list stays empty. */
  emptyLabel?: string
  /** Names the list. Default: the trigger names it (`aria-labelledby`). */
  'aria-label'?: string
  /** The id of the `role="menu"` list, which the trigger's `aria-controls` names. Default: a generated one. */
  id?: string
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is the box around the trigger, `paper` the surface of the list, `list` the `role="menu"` list - every submenu's too. The menu's own `role`, `id` and name win over `list`. */
  slotProps?: SlotProps<MenuSlot>
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  'data-testid'?: string
}

/**
 * The slots of the `Menu` component: the element that opens it (a `Button`, a `Pressable`... - it is
 * given `aria-haspopup`, `aria-expanded`, `aria-controls` and the listeners that open it), its
 * `MenuItem` rows and `MenuDivider`s, and what an empty menu says.
 */
export interface MenuSlots {
  trigger?: Slot
  default?: Slot
  emptyLabel?: Slot
}

/**
 * What a `Menu` emits: `open` and `close` (with the event and why) when it asks to open or close,
 * `update:isOpen` for `v-model:isOpen`, `step` when Left or Right has nowhere further to go, `select`
 * with a chosen row's `value`, and `keydown` with the keys of its lists after it handled them.
 */
export type MenuEmits = {
  open: () => true
  close: (event: Event, reason: MenuCloseReason) => true
  'update:isOpen': (isOpen: boolean) => true
  step: (step: MenuStep) => true
  select: (value: string | number) => true
  keydown: (event: KeyboardEvent) => true
}

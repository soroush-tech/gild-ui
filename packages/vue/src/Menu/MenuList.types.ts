import type { MenuListOwnProps } from '@gild-ui/shared/props/MenuList'
import type { StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  MenuItemValue,
  MenuListOwnerState,
  MenuListSlot,
  MenuListThemeConfig,
} from '@gild-ui/shared/props/MenuList'

/**
 * The props of `MenuList`: its own props, its id and name, and `style`. The rows are the default slot;
 * a chosen row with a value is the `select` event, and the keys of the list the `keydown` event.
 */
export type MenuListProps = MenuListOwnProps & {
  id?: string
  /** Overrides the CSS of the list: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'aria-label'?: string
  'aria-labelledby'?: string
  'data-testid'?: string
}

/** The slots of the `MenuList` component: its `MenuItem` rows and `MenuDivider`s. */
export interface MenuListSlots {
  default?: Slot
}

/**
 * What a `MenuList` emits: `select` with a row's `value` when a row that has one is chosen, and
 * `keydown` with a key of the list before the list moves for it - `preventDefault()` keeps it from
 * the list.
 */
export type MenuListEmits = {
  select: (value: string | number) => true
  keydown: (event: KeyboardEvent) => true
}

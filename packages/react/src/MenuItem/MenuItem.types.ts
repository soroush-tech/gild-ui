import type { ElementType, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { MenuItemOwnProps, MenuItemSlot, MenuItemValue } from '@gild-ui/shared/props/MenuItem'

export type {
  MenuItemColor,
  MenuItemOwnerState,
  MenuItemRole,
  MenuItemSize,
  MenuItemSlot,
  MenuItemTextColor,
  MenuItemThemeConfig,
} from '@gild-ui/shared/props/MenuItem'

export interface MenuItemProps extends MenuItemOwnProps {
  /** The row label. */
  children: ReactNode
  /** The element used for the root node - a tag name or a component. Default: `'li'`. */
  as?: ElementType
  /** Fired with `value` when the option is chosen. Injected by `Select`. */
  onSelect?: (value: MenuItemValue) => void
  /** Menu only: an icon in the leading column. Every row keeps the column, so labels line up; a selected checkable row shows a tick there. */
  startIcon?: ReactNode
  /** Menu only: the row's keyboard shortcut, shown at its end. A string is also given to the row as `aria-keyshortcuts`. */
  shortcut?: ReactNode
  /** Menu only: what a screen reader hears of the row's keys - the `aria-keyshortcuts` form, such as `Control+=` - where it differs from what `shortcut` shows (`Ctrl+=`). Without it, a string `shortcut` is announced as it is. */
  'aria-keyshortcuts'?: string
  /** Menu only: fired when the row is chosen, by a click, Enter or Space. */
  onClick?: (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => void
  /** Menu only: the rows of a submenu this row opens. `null` or `[]` is a submenu with nothing in it yet - see `emptyLabel`. */
  submenu?: ReactNode
  /** Menu only: shown as one disabled row in an empty submenu ("Coming soon"). Without it, the submenu stays empty. */
  emptyLabel?: ReactNode
  /** Menu only: a control of the row's own beside it - a close button. It sits in the row's `role="none"` entry, out of the arrow keys and hidden from assistive technology (a menu owns rows alone), so it is the pointer's: give it `tabIndex={-1}`, and the row a key of its own through `MenuList`'s `onKeyDown`. */
  secondaryAction?: ReactNode
  id?: string
  className?: string
  /** Overrides the CSS of the row: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<MenuItemSlot>
  'data-testid'?: string
}

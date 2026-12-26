import type { KeyboardEvent, MouseEvent, ReactElement, ReactNode, Ref, SyntheticEvent } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type {
  MenuCloseReason,
  MenuItemValue,
  MenuOwnProps,
  MenuSlot,
  MenuStep,
} from '@gild-ui/shared/props/Menu'
import type { MenuItemData } from '../MenuItems/MenuItems.types'

export type {
  MenuAlign,
  MenuCloseReason,
  MenuOwnerState,
  MenuSlot,
  MenuStep,
  MenuThemeConfig,
} from '@gild-ui/shared/props/Menu'

/** What a menu hands its trigger: an id, a ref, and the click and key handlers that open it. */
interface TriggerProps {
  id?: string
  ref?: Ref<HTMLElement>
  onClick?: (event: MouseEvent<HTMLElement>) => void
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
}

export interface MenuProps extends MenuOwnProps {
  /** The element that opens the menu - a `Button`, a `Pressable`... It is given `aria-haspopup`, `aria-expanded` and `aria-controls`, and must take a `ref` for focus to return to it. */
  trigger: ReactElement<TriggerProps>
  /** `MenuItem` rows and `MenuDivider`s. */
  children?: ReactNode
  /** The rows as data, in place of `children`. */
  items?: readonly MenuItemData[]
  /** Fired when the menu asks to open. */
  onOpen?: () => void
  /** Fired when the menu asks to close, with why. */
  onClose?: (event: SyntheticEvent, reason: MenuCloseReason) => void
  /** Fired when Left or Right has nowhere further to go inside the menu - so an owner such as a menu bar can step to the next menu. Swapped in right-to-left pages. */
  onStep?: (step: MenuStep) => void
  /** Fired with a row's `value` when a row that has one is chosen. */
  onSelect?: (value: MenuItemValue) => void
  /** Fired with the key events of the menu's lists - the list and every submenu's - after the menu has handled them (the arrow keys, Home, End, type-ahead, Escape): `preventDefault()` here does not undo what the menu did. */
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
  /** Shown as one disabled row when the menu has no rows. Without it, the list stays empty. */
  emptyLabel?: ReactNode
  /** Names the list. Default: the trigger names it (`aria-labelledby`). */
  'aria-label'?: string
  /** The id of the `role="menu"` list, which the trigger's `aria-controls` names. Default: a generated one. */
  id?: string
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is the box around the trigger, `paper` the surface of the list, `list` the `role="menu"` list - every submenu's too. The menu's own `role`, `id` and name win over `list`. */
  slotProps?: SlotProps<MenuSlot>
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  'data-testid'?: string
}

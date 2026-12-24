import type { KeyboardEvent, MouseEvent, ReactElement, ReactNode, SyntheticEvent } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type {
  ContextMenuOwnProps,
  ContextMenuSlot,
  MenuCloseReason,
  MenuItemValue,
} from '@gild-ui/shared/props/ContextMenu'
import type { MenuItemData } from '../MenuItems/MenuItems.types'

export type {
  ContextMenuOwnerState,
  ContextMenuSlot,
  ContextMenuThemeConfig,
} from '@gild-ui/shared/props/ContextMenu'

/** What a context menu hands its target: the right-click and key handlers that open it. */
interface TargetProps {
  onContextMenu?: (event: MouseEvent<HTMLElement>) => void
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
}

export interface ContextMenuProps extends ContextMenuOwnProps {
  /** The element whose right-click opens the menu - the canvas, a row, a card. Its own `onContextMenu` / `onKeyDown` still run. Optional when the app opens the menu itself, with `isOpen` and `anchorPosition`. */
  target?: ReactElement<TargetProps>
  /** `MenuItem` rows and `MenuDivider`s. */
  children?: ReactNode
  /** The rows as data, in place of `children`. */
  items?: readonly MenuItemData[]
  /** Fired when the menu asks to close, with why. */
  onClose?: (event: SyntheticEvent, reason: MenuCloseReason) => void
  /** Fired with a row's `value` when a row that has one is chosen. */
  onSelect?: (value: MenuItemValue) => void
  /** Fired with the key events of the menu's lists - the list and every submenu's - after the menu has handled them (the arrow keys, Home, End, type-ahead, Escape): `preventDefault()` here does not undo what the menu did. */
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
  /** Shown as one disabled row when the menu has no rows. Without it, the list stays empty. */
  emptyLabel?: ReactNode
  /** Names the list. */
  'aria-label'?: string
  /** The id of the `role="menu"` list. Default: a generated one. */
  id?: string
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is the box around the target, `paper` the surface of the list, `list` the `role="menu"` list - every submenu's too. The menu's own `role`, `id` and name win over `list`. */
  slotProps?: SlotProps<ContextMenuSlot>
  'data-testid'?: string
}

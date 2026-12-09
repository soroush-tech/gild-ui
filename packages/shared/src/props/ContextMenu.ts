import type { ComponentConfig } from '../theme/themes'
import type { MenuOwnerState, MenuSurfaceOwnProps } from './Menu'
import type { PopoverPosition } from './Popover'

export type { MenuCloseReason, MenuItemValue } from './Menu'

/** ContextMenu's own props. Each platform adds the target (an element, or a slot) and the rest. */
export interface ContextMenuOwnProps extends MenuSurfaceOwnProps {
  /** Whether the menu is open, when the app decides: it then opens at `anchorPosition` - from a hit test, a shortcut, a toolbar button - and asks to close through `onClose`, whatever was right-clicked. Without it, the menu opens at the target's right-click or context-menu key, as before. */
  isOpen?: boolean
  /** With `isOpen`: where the menu opens - a point in the window, client coordinates, as Popover's. A changed point moves the open list. Without one, the menu stays closed. */
  anchorPosition?: PopoverPosition
}

/** The defaults a theme may set for every `ContextMenu` - a `Menu`'s, placed at the pointer. */
export type ContextMenuOwnerState = Omit<MenuOwnerState, 'align'>

/** The slots of ContextMenu a theme can style with `styleOverrides`. */
export type ContextMenuSlot = 'root' | 'paper' | 'list'

/** What `theme.components.ContextMenu` takes. */
export type ContextMenuThemeConfig = ComponentConfig<ContextMenuOwnerState, ContextMenuSlot>

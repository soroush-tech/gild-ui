import type { ElementType, MouseEvent, ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { TabOwnProps, TabSlot } from '@gild-ui/shared/props/Tab'
import type { MenuItemData } from '#src/Menu/MenuItems/MenuItems.types'

export type {
  TabIconPosition,
  TabOwnerState,
  TabSlot,
  TabThemeConfig,
} from '@gild-ui/shared/props/Tab'

export interface TabProps extends TabOwnProps {
  /** The tab's label. */
  label?: ReactNode
  /** The tab's icon, as given - its size is the icon's own (`<Icon size="sm" />`). */
  icon?: ReactNode
  /** The element the tab is rendered as. Default: `'button'`, or `'a'` with `href`. */
  as?: ElementType
  /** Fired when the tab is pressed. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /**
   * The rows of the tab's menu - the entries `Menu` and `ContextMenu` take as `items`. The tab gets a
   * button beside it that opens the menu, the pointer's (hidden from assistive technology, out of the tab
   * order, as the close button is); from the keyboard Shift+F10 or the context-menu key opens it at the
   * focused tab, which says so (`aria-haspopup`, `aria-keyshortcuts`); a right click opens it too, and
   * a long press on a phone. Its tooltip and name are `contextMenuLabel`. Something to show that is not
   * a control (a badge) goes in `label`.
   */
  contextMenuItems?: readonly MenuItemData[]
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TabSlot>
  'data-testid'?: string
}

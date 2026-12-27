import type { TabOwnProps, TabSlot } from '@gild-ui/shared/props/Tab'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'
import type { MenuItemData } from '../Menu/MenuItems.types'

export type {
  TabIconPosition,
  TabOwnerState,
  TabSlot,
  TabThemeConfig,
} from '@gild-ui/shared/props/Tab'

/**
 * The props of `Tab`: its own props, its label as text, `as`, `style` and `slotProps`. The label
 * is the `label` slot when it is more than text, the icon is the `icon` slot, and the rows of its menu
 * are data (`contextMenuItems`); a press is the `click` event. Its `data-*` and `aria-*` attributes
 * name the tab, so they go to it, not to its box.
 */
export type TabProps = TabOwnProps & {
  /** The tab's label, as text; the `label` slot takes anything else. */
  label?: string
  /**
   * The rows of the tab's menu - the entries `Menu` and `ContextMenu` take as `items`. The tab gets a
   * button beside it that opens the menu, the pointer's (hidden from assistive technology, out of the tab
   * order, as the close button is); from the keyboard Shift+F10 or the context-menu key opens it at the
   * focused tab, which says so (`aria-haspopup`, `aria-keyshortcuts`); a right click opens it too. Its
   * tooltip and name are `contextMenuLabel`. Something to show that is not a control (a badge) goes in
   * the `label` slot.
   */
  contextMenuItems?: readonly MenuItemData[]
  /** The element the tab is rendered as - a tag name or a component. Default: `'button'`, or `'a'` with `href`. */
  as?: Tag
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TabSlot>
  'data-testid'?: string
}

/** The slots of the `Tab` component: its label and its icon. */
export interface TabSlots {
  label?: Slot
  icon?: Slot
}

/** What a `Tab` emits: `click` when it is pressed, before it is chosen. */
export type TabEmits = {
  click: (event: MouseEvent) => true
}

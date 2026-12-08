import { menuItemEntryShouldForwardProp, menuItemShouldForwardProp } from '../styles/MenuItem'

/**
 * What each styled element of `MenuItem` gives the theme - its `theme.components` name, its slot and
 * its label, and the props it keeps from the element - written once for every platform's `styled`.
 */
export const menuItemElements = {
  root: { name: 'MenuItem', label: 'MenuItem', shouldForwardProp: menuItemShouldForwardProp },
  check: { name: 'MenuItem', slot: 'check', label: 'MenuItemCheck' },
  startIcon: { name: 'MenuItem', slot: 'startIcon', label: 'MenuItemStartIcon' },
  label: { name: 'MenuItem', slot: 'label', label: 'MenuItemLabel' },
  shortcut: { name: 'MenuItem', slot: 'shortcut', label: 'MenuItemShortcut' },
  submenuIcon: { name: 'MenuItem', slot: 'submenuIcon', label: 'MenuItemSubmenuIcon' },
  entry: {
    name: 'MenuItem',
    slot: 'entry',
    label: 'MenuItemEntry',
    shouldForwardProp: menuItemEntryShouldForwardProp,
  },
  secondaryAction: { name: 'MenuItem', slot: 'secondaryAction', label: 'MenuItemSecondaryAction' },
} as const

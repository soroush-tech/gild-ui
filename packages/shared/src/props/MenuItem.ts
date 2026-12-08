import type { ThemeText, ThemeColor, ThemeSize } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

/** The value a row stands for - what `Select` and a menu's `onSelect` are told. */
export type MenuItemValue = string | number

export type MenuItemColor = keyof Theme['palette']
export type MenuItemSize = keyof Theme['sizes']
export type MenuItemTextColor = keyof Theme['text']
/** A menu row's role: a command, the current choice of a group, or an on/off setting. */
export type MenuItemRole = 'menuitem' | 'menuitemradio' | 'menuitemcheckbox'

/**
 * MenuItem's own props. Each platform adds the label (its children, or the default slot), `as`, the
 * nodes (`startIcon`, `shortcut`, `submenu`, `emptyLabel`, `secondaryAction`), the callbacks, `id`,
 * `aria-keyshortcuts`, `style`, `className` and `slotProps`.
 */
export interface MenuItemOwnProps {
  /** The value this row represents - reported to `Select`'s `onChange`, or `MenuList`'s `onSelect`. Required inside a `Select`. */
  value?: MenuItemValue
  /** Disables the row - it cannot be highlighted or chosen. In a menu the keys skip it. */
  disabled?: boolean
  /** Marks the row as the current selection. Injected by `Select`; in a menu it sets `aria-checked` on `menuitemradio` / `menuitemcheckbox` rows. */
  selected?: boolean
  /** Marks the option as the keyboard-highlighted row. Injected by `Select`. */
  highlighted?: boolean
  /** Reserves a leading checkmark slot for multi-select menus. Injected by `Select`. */
  multiple?: boolean
  /** Accent color - resolves to `theme.palette[color]`. Injected by `Select` or `MenuList`; the item's own value wins. Default: 'primary', overridable via `theme.defaults.color`. */
  color?: MenuItemColor
  /** Base text color of the row - resolves against `theme.text`. When unset, falls back to the accent color's `main`. Injected by `Select` or `MenuList`; the item's own value wins. */
  textColor?: MenuItemTextColor
  /** Density token - resolves against `theme.sizes`. Injected by `Select` or `MenuList`. Default: 'md', overridable via `theme.defaults.size`. */
  size?: MenuItemSize
  /** Compact vertical padding, independent of `size`. Default: `false`. */
  dense?: boolean
  /** Remove the left and right padding. Default: `false`. */
  disableGutters?: boolean
  /** Add a 1px bottom border to separate the row. Default: `false`. */
  divider?: boolean
  /** Focus the row on first mount, and whenever `autoFocus` flips from `false` to `true`. Default: `false`. */
  autoFocus?: boolean
  /** Class applied only while the row has keyboard focus - a `:focus-visible` hook. */
  focusVisibleClassName?: string
  /** Menu only: the row's role. Default: `'menuitem'`. */
  role?: MenuItemRole
  /** Menu only: why the row is off - its tooltip and accessible description. */
  note?: string
  /** Menu only: leaves `secondaryAction` in the accessibility tree - a screen reader finds the control by its own name - rather than hidden from it. A menu owns rows alone, so a control beside a row is an exception a tool may report; name it, and keep it out of the tab order. Default: `false`. */
  shouldAnnounceSecondaryAction?: boolean
}

/** The defaults a theme may set for every `MenuItem` - a list's own values win. */
export interface MenuItemOwnerState {
  color?: ThemeColor
  textColor?: keyof ThemeText
  size?: ThemeSize
  dense?: boolean
}

/** The slots of MenuItem a theme can style with `styleOverrides`. */
export type MenuItemSlot =
  | 'root'
  | 'check'
  | 'startIcon'
  | 'label'
  | 'shortcut'
  | 'submenuIcon'
  | 'entry'
  | 'secondaryAction'

/** What `theme.components.MenuItem` takes. */
export type MenuItemThemeConfig = ComponentConfig<MenuItemOwnerState, MenuItemSlot>

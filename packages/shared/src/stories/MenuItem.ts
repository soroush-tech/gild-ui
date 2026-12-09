import type { MenuItemOwnProps } from '../props/MenuItem'
import {
  asTokens,
  buttonColorTokens,
  menuItemRoleTokens,
  textColorTokens,
  textInputSizeTokens,
} from './storiesOptions'

/** The controls the stories of `MenuItem` show, on every platform: a Select's option. */
export const menuItemControls: string[] = [
  'value',
  'children',
  'disabled',
  'selected',
  'highlighted',
  'multiple',
  'color',
  'textColor',
  'size',
  'dense',
  'disableGutters',
  'divider',
  'autoFocus',
  'as',
]

/** The args of `MenuItem`'s stories, on every platform, after its catalog example's. */
export const menuItemArgs = { color: 'primary', size: 'md' } satisfies Partial<MenuItemOwnProps>

/**
 * The argTypes of `MenuItem`'s stories, on every platform. `value`, `children`, `startIcon` and
 * `submenu` are each platform's to describe - and the last two to map - so here they hold only
 * their control and table.
 */
export const menuItemArgTypes = {
  value: {
    control: 'text',
    table: { category: 'Content' },
  },
  children: {
    control: 'text',
    table: { category: 'Content' },
  },
  disabled: {
    control: 'boolean',
    description: 'Disables the option.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  selected: {
    control: 'boolean',
    description: 'Marks the option as selected. Injected by Select.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  highlighted: {
    control: 'boolean',
    description: 'Marks the option as keyboard-highlighted. Injected by Select.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  multiple: {
    control: 'boolean',
    description: 'Reserves a leading checkmark slot. Injected by Select.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: 'Accent color - resolves to `theme.palette[color]`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  textColor: {
    control: { type: 'select' },
    options: textColorTokens,
    description: 'Base text color of the row - resolves against `theme.text`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  size: {
    control: { type: 'select' },
    options: textInputSizeTokens,
    description: 'Density - resolves against `theme.sizes`.',
    table: { category: 'Layout', defaultValue: { summary: 'md' } },
  },
  dense: {
    control: 'boolean',
    description: 'Compact vertical padding, independent of `size`.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
  disableGutters: {
    control: 'boolean',
    description: 'Remove the left and right padding.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
  divider: {
    control: 'boolean',
    description: 'Add a 1px bottom border to separate the row.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  autoFocus: {
    control: 'boolean',
    description: 'Focus the row on first mount (and when it flips false -> true).',
    table: { category: 'Focus', defaultValue: { summary: 'false' } },
  },
  role: {
    control: { type: 'select' },
    options: menuItemRoleTokens,
    description: 'In a menu: a command, one of a set (radio), or on and off (checkbox).',
    table: { category: 'Behavior', defaultValue: { summary: 'menuitem' } },
  },
  startIcon: {
    control: { type: 'select' },
    table: { category: 'Content' },
  },
  shortcut: {
    control: 'text',
    description: "In a menu: the keys that run it, at the row's end - also `aria-keyshortcuts`.",
    table: { category: 'Content' },
  },
  note: {
    control: 'text',
    description: 'In a menu: why a disabled row is off - its tooltip and description.',
    table: { category: 'Content' },
  },
  submenu: {
    control: { type: 'select' },
    table: { category: 'Content' },
  },
  emptyLabel: {
    control: 'text',
    description: 'In a menu: the one disabled row an empty submenu shows.',
    table: { category: 'Content' },
  },
  as: {
    control: { type: 'select' },
    options: asTokens,
    description: 'The element used for the root node.',
    table: { category: 'Layout', defaultValue: { summary: 'li' } },
  },
} as const

/** The controls of `MenuItem`'s `MenuRow` story, on every platform: a menu's row. */
export const menuRowControls: string[] = [
  'children',
  'role',
  'selected',
  'disabled',
  'startIcon',
  'shortcut',
  'note',
  'submenu',
  'emptyLabel',
  'color',
  'textColor',
  'size',
  'dense',
]

/** The args of `MenuItem`'s `MenuRow` story, on every platform: `startIcon` names a mapped icon. */
export const menuRowArgs = {
  value: undefined,
  children: 'Rename...',
  role: 'menuitem',
  startIcon: 'edit_note',
  shortcut: 'F2',
} as const

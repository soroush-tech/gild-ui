import type { ContextMenuOwnProps } from '../props/ContextMenu'
import type { MenuOwnProps } from '../props/Menu'
import type { MenuItemRole, MenuItemValue } from '../props/MenuItem'
import type { MenuListOwnProps } from '../props/MenuList'
import { m, maxHeight, p, width } from './storiesArgs'
import {
  buttonColorTokens,
  menuAlignTokens,
  spaceTokens,
  textColorTokens,
  textInputSizeTokens,
  zOrderTokens,
} from './storiesOptions'

// The argTypes the menu family's stories share: a menu's and a context menu's surface, and the
// look a list gives every row.
const marginThreshold = {
  control: { type: 'select' },
  options: spaceTokens,
  description: "The least room between the list and the window's edge - a `theme.space` key.",
  table: { category: 'Layout', defaultValue: { summary: '2' } },
} as const
const elevation = {
  control: { type: 'range', min: 0, max: 24, step: 1 },
  description: 'Shadow depth of the surface - resolves against `theme.shadows`.',
  table: { category: 'Visual', defaultValue: { summary: '8' } },
} as const
const layer = {
  control: { type: 'select' },
  options: zOrderTokens,
  description: 'Stacking layer from `theme.zOrder`.',
  table: { category: 'Behavior', defaultValue: { summary: 'modal' } },
} as const
const emptyLabel = {
  control: 'text',
  description: 'Shown as one disabled row when the menu has no rows.',
  table: { category: 'Content' },
} as const
const surfaceColor = {
  control: { type: 'select' },
  options: buttonColorTokens,
  description: 'Accent color for every row - resolves to `theme.palette`.',
  table: { category: 'Visual' },
} as const
const surfaceTextColor = {
  control: { type: 'select' },
  options: textColorTokens,
  description: "Every row's text color - resolves against `theme.text`.",
  table: { category: 'Visual' },
} as const
const size = {
  control: { type: 'select' },
  options: textInputSizeTokens,
  description: 'Density for every row - resolves against `theme.sizes`.',
  table: { category: 'Layout' },
} as const
const dense = {
  control: 'boolean',
  description: 'Compact vertical padding for every row.',
  table: { category: 'Layout' },
} as const

/** The controls the stories of `ContextMenu` show, on every platform. */
export const contextMenuControls: string[] = [
  'marginThreshold',
  'elevation',
  'layer',
  'emptyLabel',
  'color',
  'textColor',
  'size',
  'dense',
  'aria-label',
]

/** The args of `ContextMenu`'s stories, on every platform, after its catalog example's. */
export const contextMenuArgs = {
  marginThreshold: 2,
  elevation: 8,
  layer: 'modal',
  color: 'primary',
  size: 'md',
} satisfies Partial<ContextMenuOwnProps>

/** The argTypes of `ContextMenu`'s stories, on every platform. */
export const contextMenuArgTypes = {
  marginThreshold,
  elevation,
  layer,
  emptyLabel,
  color: surfaceColor,
  textColor: surfaceTextColor,
  size,
  dense,
  'aria-label': {
    control: 'text',
    description: 'Names the list.',
    table: { category: 'Content' },
  },
} as const

/** The controls the stories of `Menu` show, on every platform. */
export const menuControls: string[] = [
  'align',
  'defaultOpen',
  'marginThreshold',
  'elevation',
  'borderRadius',
  'layer',
  'emptyLabel',
  'color',
  'textColor',
  'size',
  'dense',
  'aria-label',
]

/** The args of `Menu`'s stories, on every platform, after its catalog example's. */
export const menuArgs = {
  align: 'start',
  defaultOpen: false,
  ...contextMenuArgs,
} satisfies Partial<MenuOwnProps>

/** The argTypes of `Menu`'s stories, on every platform. */
export const menuArgTypes = {
  align: {
    control: { type: 'select' },
    options: menuAlignTokens,
    description: 'Which edge of the trigger the list lines up with.',
    table: { category: 'Layout', defaultValue: { summary: 'start' } },
  },
  defaultOpen: {
    control: 'boolean',
    description: 'Uncontrolled initial open state.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  marginThreshold,
  elevation,
  borderRadius: {
    control: { type: 'select' },
    options: ['sq', 'sm', 'md', 'lg'],
    description: 'Corner radius of the list - resolves against `theme.radii`.',
    table: { category: 'Visual' },
  },
  layer,
  emptyLabel,
  color: surfaceColor,
  textColor: surfaceTextColor,
  size,
  dense,
  'aria-label': {
    control: 'text',
    description: 'Names the list. Without it the trigger names it.',
    table: { category: 'Content' },
  },
} as const

/** The controls the stories of `MenuList` show, on every platform. */
export const menuListControls: string[] = [
  'aria-label',
  'shouldWrap',
  'shouldAutoFocus',
  'color',
  'textColor',
  'size',
  'dense',
  'p',
  'm',
  'width',
  'maxHeight',
]

/** The args of `MenuList`'s stories, on every platform, after its catalog example's. */
export const menuListArgs = {
  shouldWrap: true,
  shouldAutoFocus: false,
  color: 'primary',
  size: 'md',
} satisfies Partial<MenuListOwnProps>

/** The argTypes of `MenuList`'s stories, on every platform. */
export const menuListArgTypes = {
  'aria-label': {
    control: 'text',
    description: 'Names the menu.',
    table: { category: 'Content' },
  },
  shouldWrap: {
    control: 'boolean',
    description: 'Carry the arrow keys past the last row to the first, and back.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  shouldAutoFocus: {
    control: 'boolean',
    description: 'Focus the checked row, or the first enabled one, on mount.',
    table: { category: 'Focus', defaultValue: { summary: 'false' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: "Accent color for every row's focus shading - resolves to `theme.palette`.",
    table: { category: 'Visual' },
  },
  textColor: {
    control: { type: 'select' },
    options: textColorTokens,
    description: 'Base text color for every row - resolves against `theme.text`.',
    table: { category: 'Visual' },
  },
  size,
  dense,
  p,
  m,
  width,
  maxHeight,
} as const

/** A row of `MenuItems` as data, with a text label - what both platforms' rows take. */
type MenuItemsRow =
  | { type: 'divider' }
  | {
      value?: MenuItemValue
      label: string
      role?: MenuItemRole
      selected?: boolean
      disabled?: boolean
      shortcut?: string
      note?: string
      submenu?: MenuItemsRow[]
      emptyLabel?: string
    }

const items: MenuItemsRow[] = [
  { value: 'new', label: 'New branch...', shortcut: 'Control+B' },
  { value: 'checkout', label: 'Checkout...', disabled: true, note: 'Coming later' },
  { type: 'divider' },
  {
    label: 'Local branches',
    submenu: [
      { value: 'main', label: 'main', role: 'menuitemradio', selected: true },
      { value: 'feat', label: 'feat/menu', role: 'menuitemradio' },
    ],
  },
  { label: 'Remote branches', submenu: [], emptyLabel: 'Coming soon' },
]

/** The args of `MenuItems`' stories, on every platform: the rows. */
export const menuItemsArgs = { items }

/** The argTypes of `MenuItems`' stories, on every platform. */
export const menuItemsArgTypes = {
  items: {
    control: 'object',
    description:
      "The rows as data: a row's props with its `label`, `{ type: 'divider' }`, or a row with a `submenu` of more entries.",
    table: { category: 'Content' },
  },
} as const

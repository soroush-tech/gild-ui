import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, type Component, type VNodeChild } from 'vue'
import { menuItemCatalog } from '@gild-ui/core/catalog/entries'
import { StyleSheet } from '..'
import {
  asTokens,
  buttonColorTokens,
  menuItemRoleTokens,
  textColorTokens,
  textInputSizeTokens,
} from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Icon, icons, type IconName } from '../Icon'
import { MenuList } from '../Menu'
import { Paper } from '../Paper'
import { MenuItem } from './MenuItem'

// A menu row's controls pick by name: an icon, and a submenu of rows, an empty one, or none.
const iconMapping = {
  none: undefined,
  ...Object.fromEntries(
    (Object.keys(icons) as IconName[]).map((name) => [
      name,
      h(Icon, { key: name, name, size: 'sm', color: 'inherit' }),
    ])
  ),
}
const submenuMapping = {
  none: undefined,
  rows: [
    h(MenuItem, { key: 'main', role: 'menuitemradio', selected: true }, () => 'main'),
    h(MenuItem, { key: 'feat', role: 'menuitemradio' }, () => 'feat/menu'),
  ],
  empty: [],
}

const sheet = StyleSheet.create({
  paper: { width: 220 },
  list: { margin: 0, padding: '0.25rem 0', listStyle: 'none' },
})

/**
 * A row of the args: `children` its default slot, and `startIcon` and `submenu` (the mapped
 * vnodes) its slots of the same names.
 */
const renderMenuItem = (args: Record<string, unknown>) => {
  const { children, startIcon, submenu, ...props } = args
  const slots: Record<string, () => VNodeChild> = {}
  if (children !== undefined) slots.default = () => children as VNodeChild
  if (startIcon !== undefined) slots.startIcon = () => startIcon as VNodeChild
  if (submenu !== undefined) slots.submenu = () => submenu as VNodeChild
  return h(MenuItem, props, slots)
}

const meta: Meta = {
  title: 'Theme/MenuItem',
  component: storyComponent(MenuItem),
  tags: ['autodocs'],
  render: (args) => ({ render: () => renderMenuItem(args) }),
  parameters: {
    layout: 'padded',
    controls: {
      include: [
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
      ],
    },
  },
  args: {
    ...exampleArgs(menuItemCatalog.example),
    color: 'primary',
    size: 'md',
  },
  argTypes: {
    value: {
      control: 'text',
      description: "The value this option represents - reported to Select's change.",
      table: { category: 'Content' },
    },
    children: {
      control: 'text',
      description: 'The option label - the default slot.',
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
      options: Object.keys(iconMapping),
      mapping: iconMapping,
      description:
        "In a menu: the row's leading icon - a checked row shows its tick there. The `startIcon` slot.",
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
      options: Object.keys(submenuMapping),
      mapping: submenuMapping,
      description:
        'In a menu: rows that open beside this one; none or an empty list. The `submenu` slot.',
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
  },
  decorators: [
    // A Select's rows sit in a listbox; a menu row's story brings its own MenuList.
    (story: () => Component, { parameters }) => ({
      render: () =>
        h(Paper, { elevation: 8, p: 0, borderRadius: 'sm', style: sheet.paper }, () =>
          parameters.isInMenu ? h(story()) : h('ul', { class: sheet.list.className }, h(story()))
        ),
    }),
  ],
}

export default meta
type Story = StoryObj

export const Default: Story = {}

// In a MenuList the row is a menu row: a command with an icon, its keys, a note when it is
// off, a submenu - its role from the list, not a Select's option.
export const MenuRow: Story = {
  parameters: {
    isInMenu: true,
    controls: {
      include: [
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
      ],
    },
  },
  args: {
    value: undefined,
    children: 'Rename...',
    role: 'menuitem',
    startIcon: 'edit_note',
    shortcut: 'F2',
  },
  render: (args) => ({
    render: () =>
      h(MenuList, { 'aria-label': 'File' }, () => [
        h(MenuItem, null, () => 'New file...'),
        renderMenuItem(args),
        h(MenuItem, { disabled: true, note: 'Nothing to undo' }, () => 'Undo'),
      ]),
  }),
}

export const Selected: Story = {
  args: { selected: true },
}

export const States: Story = {
  render: () => ({
    render: () => [
      h(MenuItem, { value: 'a' }, () => 'Default'),
      h(MenuItem, { value: 'b', highlighted: true }, () => 'Highlighted'),
      h(MenuItem, { value: 'c', selected: true }, () => 'Selected'),
      h(MenuItem, { value: 'd', disabled: true }, () => 'Disabled'),
    ],
  }),
}

export const MultipleWithCheckmark: Story = {
  render: () => ({
    render: () => [
      h(MenuItem, { value: 'a', multiple: true, selected: true }, () => 'Selected'),
      h(MenuItem, { value: 'b', multiple: true }, () => 'Unselected'),
    ],
  }),
}

export const DividersAndDense: Story = {
  render: () => ({
    render: () => [
      h(MenuItem, { value: 'a', divider: true }, () => 'Profile'),
      h(MenuItem, { value: 'b', divider: true }, () => 'Settings'),
      h(MenuItem, { value: 'c', dense: true }, () => 'Compact row'),
      h(MenuItem, { value: 'd', dense: true }, () => 'Another compact row'),
    ],
  }),
}

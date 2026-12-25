import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, type Component, type VNodeChild } from 'vue'
import { menuItemCatalog } from '@gild-ui/core/catalog/entries'
import { StyleSheet } from '..'
import {
  menuItemArgs,
  menuItemArgTypes,
  menuItemControls,
  menuRowArgs,
  menuRowControls,
} from '@gild-ui/shared/stories/MenuItem'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Icon, icons, type IconName } from '../Icon'
import { MenuList } from '../Menu'
import { Paper } from '../Paper'
import { MenuItem } from './MenuItem'

// A menu row's controls pick by name: an icon, and a submenu of rows, an empty one, or none. The
// args keep the name - plain data Storybook can serialise - and the row is drawn with what it names.
const iconMapping: Record<string, VNodeChild> = {
  none: undefined,
  ...Object.fromEntries(
    (Object.keys(icons) as IconName[]).map((name) => [
      name,
      h(Icon, { key: name, name, size: 'sm', color: 'inherit' }),
    ])
  ),
}
const submenuMapping: Record<string, VNodeChild> = {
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
 * A row of the args: `children` its default slot, and what `startIcon` and `submenu` name its
 * slots of the same names.
 */
const renderMenuItem = (args: Record<string, unknown>) => {
  const { children, startIcon, submenu, ...props } = args
  const icon = iconMapping[String(startIcon)]
  const rows = submenuMapping[String(submenu)]
  const slots: Record<string, () => VNodeChild> = {}
  if (children !== undefined) slots.default = () => children as VNodeChild
  if (icon !== undefined) slots.startIcon = () => icon
  if (rows !== undefined) slots.submenu = () => rows
  return h(MenuItem, props, slots)
}

const meta: Meta = {
  title: 'Theme/MenuItem',
  component: storyComponent(MenuItem),
  tags: ['autodocs'],
  render: (args) => ({ render: () => renderMenuItem(args) }),
  parameters: {
    layout: 'padded',
    controls: { include: menuItemControls },
  },
  args: { ...exampleArgs(menuItemCatalog.example), ...menuItemArgs },
  argTypes: {
    ...menuItemArgTypes,
    value: {
      ...menuItemArgTypes.value,
      description: "The value this option represents - reported to Select's change.",
    },
    children: { ...menuItemArgTypes.children, description: 'The option label - the default slot.' },
    startIcon: {
      ...menuItemArgTypes.startIcon,
      options: Object.keys(iconMapping),
      description:
        "In a menu: the row's leading icon - a checked row shows its tick there. The `startIcon` slot.",
    },
    submenu: {
      ...menuItemArgTypes.submenu,
      options: Object.keys(submenuMapping),
      description:
        'In a menu: rows that open beside this one; none or an empty list. The `submenu` slot.',
    },
  },
  decorators: [
    // A Select's rows sit in a listbox; a menu row's story brings its own MenuList.
    (story: () => Component, { parameters }) => ({
      render: () =>
        h(Paper, { elevation: 8, p: 0, borderRadius: 'sm', style: sheet.paper }, () =>
          parameters.isInMenu
            ? h(story())
            : h(
                'ul',
                { role: 'listbox', 'aria-label': 'Platform', class: sheet.list.className },
                h(story())
              )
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
    controls: { include: menuRowControls },
  },
  args: menuRowArgs,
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

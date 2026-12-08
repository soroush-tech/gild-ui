import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, type Component } from 'vue'
import { storyComponent } from '../testing/stories/renderExample'
import { Paper } from '../Paper'
import { MenuList } from './MenuList'
import { MenuItems } from './MenuItems'
import type { MenuItemData } from './MenuItems.types'

const items: MenuItemData[] = [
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

const meta: Meta = {
  title: 'Theme/Menu/MenuItems',
  component: storyComponent(MenuItems),
  tags: ['autodocs'],
  args: { items },
  parameters: {
    layout: 'padded',
    controls: { include: ['items'] },
  },
  argTypes: {
    items: {
      control: 'object',
      description:
        "The rows as data: a row's props with its `label`, `{ type: 'divider' }`, or a row with a `submenu` of more entries.",
      table: { category: 'Content' },
    },
  },
  decorators: [
    (story: () => Component) => ({
      render: () =>
        h(Paper, { elevation: 8, p: 0, borderRadius: 'sm', width: 240 }, () =>
          h(MenuList, { 'aria-label': 'Branch' }, () => h(story()))
        ),
    }),
  ],
}

export default meta
type Story = StoryObj

export const Default: Story = {}

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { sidebarItemCatalog } from '@gild-ui/core/catalog/entries'
import { icons, type IconName } from '../Icon'
import { buttonColorTokens, textInputSizeTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Sidebar } from './Sidebar'
import { SidebarItem } from './SidebarItem'

// The args as the item's props: `icon` and `label` are required, and the example always has them.
type ItemArgs = Record<string, unknown> & { icon: IconName; label: string }

const iconNames = Object.keys(icons)

const meta: Meta = {
  title: 'Theme/Sidebar/SidebarItem',
  component: storyComponent(SidebarItem),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['icon', 'label', 'variant', 'color', 'size', 'isSelected', 'disabled'] },
  },
  args: exampleArgs(sidebarItemCatalog.example),
  argTypes: {
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: 'Palette the selected fill and press highlight derive from.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    size: {
      control: { type: 'select' },
      options: textInputSizeTokens,
      description: 'Padding and font size - resolves against `theme.sizes`.',
      table: { category: 'Layout', defaultValue: { summary: 'sm' } },
    },
    icon: {
      control: 'select',
      options: iconNames,
      description: 'Icon shown in both the collapsed and open states.',
      table: { category: 'Content' },
    },
    label: {
      control: 'text',
      description: 'Accessible name; also the default visible content while open.',
      table: { category: 'Content' },
    },
    variant: {
      control: 'radio',
      options: ['text', 'outlined', 'plain'],
      description:
        'Borderless (`text`), bordered (`outlined`), or `plain` - no fill or hover feedback.',
      table: { category: 'Visual' },
    },
    isSelected: {
      control: 'boolean',
      description: 'Active state - drives `aria-pressed` and the selected fill.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the item.',
      table: { category: 'State' },
    },
  },
  // Items live inside a Sidebar - it provides the open/anchor context.
  render: (args) => ({
    render: () =>
      h(Sidebar, { 'aria-label': 'Panels', isOpen: true }, () => h(SidebarItem, args as ItemArgs)),
  }),
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const Selected: Story = {
  args: { isSelected: true, icon: 'terminal', label: 'Terminal console' },
}

export const Outlined: Story = {
  args: { variant: 'outlined', icon: 'history', label: 'Gist history' },
}

// Custom children - the default slot - replace the label text while open; the label stays the
// accessible name.
export const WithChildren: Story = {
  args: { icon: 'edit_note', label: 'Drafts' },
  render: (args) => ({
    render: () =>
      h(Sidebar, { 'aria-label': 'Panels', isOpen: true }, () =>
        h(SidebarItem, args as ItemArgs, () => h('span', 'Drafts (3)'))
      ),
  }),
}

export const Disabled: Story = {
  args: { disabled: true, icon: 'history', label: 'Gist history' },
}

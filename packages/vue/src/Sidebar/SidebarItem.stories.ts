import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { sidebarItemCatalog } from '@gild-ui/core/catalog/entries'
import { sidebarItemArgTypes, sidebarItemControls } from '@gild-ui/shared/stories/SidebarItem'
import type { IconName } from '../Icon'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Sidebar } from './Sidebar'
import { SidebarItem } from './SidebarItem'

// The args as the item's props: `icon` and `label` are required, and the example always has them.
type ItemArgs = Record<string, unknown> & { icon: IconName; label: string }

const meta: Meta = {
  title: 'Theme/Sidebar/SidebarItem',
  component: storyComponent(SidebarItem),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: sidebarItemControls },
  },
  args: exampleArgs(sidebarItemCatalog.example),
  argTypes: sidebarItemArgTypes,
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

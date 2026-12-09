import type { Meta, StoryObj } from '@storybook/react-vite'
import { sidebarItemArgTypes, sidebarItemControls } from '@gild-ui/shared/stories/SidebarItem'
import { Sidebar } from '../Sidebar'
import { exampleArgs } from '../../utils/test/renderExample'
import { SidebarItem } from './SidebarItem'
import { sidebarItemCatalog } from '@gild-ui/core/catalog/entries'

const meta: Meta<typeof SidebarItem> = {
  title: 'Theme/Sidebar/SidebarItem',
  component: SidebarItem,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: sidebarItemControls },
  },
  args: exampleArgs(sidebarItemCatalog.example),
  argTypes: sidebarItemArgTypes,
  // Items live inside a Sidebar - it provides the open/anchor context.
  render: (args) => (
    <Sidebar aria-label="Panels" isOpen>
      <SidebarItem {...args} />
    </Sidebar>
  ),
}

export default meta
type Story = StoryObj<typeof SidebarItem>

export const Default: Story = {}

export const Selected: Story = {
  args: { isSelected: true, icon: 'terminal', label: 'Terminal console' },
}

export const Outlined: Story = {
  args: { variant: 'outlined', icon: 'history', label: 'Gist history' },
}

// Custom children replace the label text while open; the label stays the
// accessible name.
export const WithChildren: Story = {
  args: { icon: 'edit_note', label: 'Drafts' },
  render: (args) => (
    <Sidebar aria-label="Panels" isOpen>
      <SidebarItem {...args}>
        <span>Drafts (3)</span>
      </SidebarItem>
    </Sidebar>
  ),
}

export const Disabled: Story = {
  args: { disabled: true, icon: 'history', label: 'Gist history' },
}

import type { Meta, StoryObj } from '@storybook/react-vite'
import { sidebarItemArgTypes, sidebarItemControls } from '@gild-ui/shared/stories/SidebarItem'
import { Sidebar } from './Sidebar'
import { SidebarItem } from './SidebarItem'

const meta: Meta<typeof SidebarItem> = {
  title: 'Theme/Sidebar/SidebarItem',
  component: SidebarItem,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: sidebarItemControls },
  },
  args: { icon: 'folder', label: 'Directory' },
  argTypes: sidebarItemArgTypes,
  // An item lives inside a Sidebar, which gives it the open state and the anchored edge.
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

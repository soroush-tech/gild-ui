import type { Meta, StoryObj } from '@storybook/react-vite'
import { navTreeArgTypes, navTreeControls } from '@gild-ui/shared/stories/NavTree'
import { NavGroup } from './NavGroup'
import { NavLink } from './NavLink'
import { NavTree } from './NavTree'

const meta: Meta<typeof NavTree> = {
  title: 'Theme/NavTree',
  component: NavTree,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: navTreeControls },
  },
  argTypes: navTreeArgTypes,
  render: (args) => (
    <NavTree width="18rem" {...args}>
      <NavGroup label="Get started">
        <NavLink href="#installation">Installation</NavLink>
        <NavLink href="#usage" isCurrent>
          Usage
        </NavLink>
      </NavGroup>
      <NavGroup label="Components" isCollapsible isOpen>
        <NavLink href="#button">Button</NavLink>
        <NavLink href="#tabs">Tabs</NavLink>
      </NavGroup>
      <NavGroup label="Packages">
        <NavLink href="#markdown" note="v1.2.3">
          Markdown
        </NavLink>
        <NavLink href="https://github.com/soroush-tech/gild-ui" isExternal note="v0.1.1">
          MCP server
        </NavLink>
      </NavGroup>
    </NavTree>
  ),
}

export default meta
type Story = StoryObj<typeof NavTree>

export const Default: Story = {}

export const Secondary: Story = { args: { color: 'secondary' } }

// A group that folds: a `details` on the web, a button over a `Collapse` on a phone.
export const Folding: Story = {
  render: (args) => (
    <NavTree width="18rem" {...args}>
      <NavGroup label="Layout" isCollapsible>
        <NavLink href="#view">View</NavLink>
        <NavLink href="#flex">Flex</NavLink>
      </NavGroup>
      <NavGroup label="Inputs" isCollapsible isOpen>
        <NavLink href="#button">Button</NavLink>
        <NavLink href="#text-input" isCurrent>
          TextInput
        </NavLink>
      </NavGroup>
    </NavTree>
  ),
}

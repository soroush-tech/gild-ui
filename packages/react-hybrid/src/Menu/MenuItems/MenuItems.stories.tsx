import type { Meta, StoryObj } from '@storybook/react-vite'
import { menuItemsArgs, menuItemsArgTypes } from '@gild-ui/shared/stories/Menu'
import { Paper } from '../../Paper'
import { MenuList } from '../MenuList'
import { MenuItems } from './MenuItems'

const meta: Meta<typeof MenuItems> = {
  title: 'Theme/Menu/MenuItems',
  component: MenuItems,
  tags: ['autodocs'],
  parameters: { layout: 'padded', controls: { include: ['items'] } },
  args: menuItemsArgs,
  argTypes: menuItemsArgTypes,
}

export default meta
type Story = StoryObj<typeof MenuItems>

// The rows as data: a row's props with its `label`, a divider, a row with a submenu.
export const Default: Story = {
  render: (args) => (
    <Paper p={0}>
      <MenuList aria-label="Branches">
        <MenuItems {...args} />
      </MenuList>
    </Paper>
  ),
}

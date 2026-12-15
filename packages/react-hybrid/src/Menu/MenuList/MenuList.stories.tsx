import type { Meta, StoryObj } from '@storybook/react-vite'
import { menuListArgs, menuListArgTypes, menuListControls } from '@gild-ui/shared/stories/Menu'
import { MenuItem } from '../../MenuItem'
import { Paper } from '../../Paper'
import { MenuDivider } from '../MenuDivider'
import { MenuList } from './MenuList'

const meta: Meta<typeof MenuList> = {
  title: 'Theme/Menu/MenuList',
  component: MenuList,
  tags: ['autodocs'],
  parameters: { layout: 'padded', controls: { include: menuListControls } },
  args: { ...menuListArgs, 'aria-label': 'File' },
  argTypes: menuListArgTypes,
}

export default meta
type Story = StoryObj<typeof MenuList>

// The arrow keys, Home, End and type-ahead move between the rows on the web; a finger presses one.
export const Default: Story = {
  render: (args) => (
    <Paper p={0}>
      <MenuList {...args}>
        <MenuItem value="open">Open...</MenuItem>
        <MenuItem value="rename" disabled>
          Rename...
        </MenuItem>
        <MenuDivider />
        <MenuItem value="delete">Delete</MenuItem>
      </MenuList>
    </Paper>
  ),
}

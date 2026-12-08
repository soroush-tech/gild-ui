import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  menuItemArgs,
  menuItemArgTypes,
  menuItemControls,
  menuRowArgs,
  menuRowControls,
} from '@gild-ui/shared/stories/MenuItem'
import { Icon } from '../Icon'
import { MenuList } from '../Menu'
import { Paper } from '../Paper'
import { MenuItem } from './MenuItem'

const meta: Meta<typeof MenuItem> = {
  title: 'Theme/MenuItem',
  component: MenuItem,
  tags: ['autodocs'],
  parameters: { layout: 'padded', controls: { include: menuItemControls } },
  args: { ...menuItemArgs, children: 'Option' },
  argTypes: menuItemArgTypes,
}

export default meta
type Story = StoryObj<typeof MenuItem>

// Outside a list: a `Select`'s option, which `Select` gives its selection and highlight.
export const Option: Story = {}

// Inside a `MenuList`: a menu row, with its icon column, its label and its shortcut.
export const MenuRow: Story = {
  parameters: { controls: { include: menuRowControls } },
  args: { ...menuRowArgs, startIcon: undefined },
  render: (args) => (
    <Paper p={0}>
      <MenuList aria-label="File">
        <MenuItem {...args} startIcon={<Icon name="edit_note" size="sm" color="inherit" />} />
        <MenuItem
          submenu={
            <>
              <MenuItem role="menuitemradio" selected>
                main
              </MenuItem>
              <MenuItem role="menuitemradio">feat/menu</MenuItem>
            </>
          }
        >
          Branches
        </MenuItem>
      </MenuList>
    </Paper>
  ),
}

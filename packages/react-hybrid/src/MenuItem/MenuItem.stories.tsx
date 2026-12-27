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
import { StyleSheet } from '..'
import { View } from '../View'
import { MenuItem } from './MenuItem'

const sheet = StyleSheet.create({ list: { margin: 0, padding: 0, web: { listStyle: 'none' } } })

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

// Outside a menu: a `Select`'s option, which `Select` gives its selection and highlight - in a
// listbox, as a `Select` draws it.
export const Option: Story = {
  decorators: [
    (Story) => (
      <View as="ul" role="listbox" aria-label="Options" style={sheet.list}>
        <Story />
      </View>
    ),
  ],
}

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

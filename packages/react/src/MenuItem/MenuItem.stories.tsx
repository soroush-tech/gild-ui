import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon, type IconName } from '../Icon'
import { icons } from '../Icon/icons'
import { MenuList } from '../Menu'
import { Paper } from '../Paper'
import { StyleSheet } from '@gild-ui/react-core/style/styled'
import { View } from '@gild-ui/react-core/View'
import { exampleArgs } from '../utils/test/renderExample'
import { MenuItem } from './MenuItem'
import { menuItemCatalog } from '@gild-ui/core/catalog/entries'
import {
  menuItemArgs,
  menuItemArgTypes,
  menuItemControls,
  menuRowArgs,
  menuRowControls,
} from '@gild-ui/shared/stories/MenuItem'

// A menu row's controls pick by name: an icon, and a submenu of rows, an empty one, or none.
const iconMapping = {
  none: undefined,
  ...Object.fromEntries(
    (Object.keys(icons) as IconName[]).map((name) => [
      name,
      <Icon key={name} name={name} size="sm" color="inherit" />,
    ])
  ),
}
const submenuMapping = {
  none: undefined,
  rows: [
    <MenuItem key="main" role="menuitemradio" selected>
      main
    </MenuItem>,
    <MenuItem key="feat" role="menuitemradio">
      feat/menu
    </MenuItem>,
  ],
  empty: [],
}

const sheet = StyleSheet.create({
  paper: { width: 220 },
  list: { margin: 0, padding: '0.25rem 0', listStyle: 'none' },
})

const meta: Meta<typeof MenuItem> = {
  title: 'Theme/MenuItem',
  component: MenuItem,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: menuItemControls },
  },
  args: { ...exampleArgs(menuItemCatalog.example), ...menuItemArgs },
  argTypes: {
    ...menuItemArgTypes,
    value: {
      ...menuItemArgTypes.value,
      description: "The value this option represents - reported to Select's onChange.",
    },
    children: { ...menuItemArgTypes.children, description: 'The option label.' },
    autoFocus: {
      ...menuItemArgTypes.autoFocus,
      description: 'Focus the row on first mount (and when it flips false → true).',
    },
    startIcon: {
      ...menuItemArgTypes.startIcon,
      options: Object.keys(iconMapping),
      mapping: iconMapping,
      description: "In a menu: the row's leading icon - a checked row shows its tick there.",
    },
    submenu: {
      ...menuItemArgTypes.submenu,
      options: Object.keys(submenuMapping),
      mapping: submenuMapping,
      description: 'In a menu: rows that open beside this one; none or an empty list.',
    },
  },
  decorators: [
    // A Select's rows sit in a listbox; a menu row's story brings its own MenuList.
    (Story, { parameters }) => (
      <Paper elevation={8} p={0} borderRadius="sm" style={sheet.paper}>
        {parameters.isInMenu ? (
          <Story />
        ) : (
          <View as="ul" role="listbox" aria-label="Platform" style={sheet.list}>
            <Story />
          </View>
        )}
      </Paper>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof MenuItem>

export const Default: Story = {}

// In a MenuList the row is a menu row: a command with an icon, its keys, a note when it is
// off, a submenu - its role from the list, not a Select's option.
export const MenuRow: Story = {
  parameters: {
    isInMenu: true,
    controls: { include: menuRowControls },
  },
  args: menuRowArgs,
  render: (args) => (
    <MenuList aria-label="File">
      <MenuItem>New file...</MenuItem>
      <MenuItem {...args} />
      <MenuItem disabled note="Nothing to undo">
        Undo
      </MenuItem>
    </MenuList>
  ),
}

export const Selected: Story = {
  args: { selected: true },
}

export const States: Story = {
  render: () => (
    <>
      <MenuItem value="a">Default</MenuItem>
      <MenuItem value="b" highlighted>
        Highlighted
      </MenuItem>
      <MenuItem value="c" selected>
        Selected
      </MenuItem>
      <MenuItem value="d" disabled>
        Disabled
      </MenuItem>
    </>
  ),
}

export const MultipleWithCheckmark: Story = {
  render: () => (
    <>
      <MenuItem value="a" multiple selected>
        Selected
      </MenuItem>
      <MenuItem value="b" multiple>
        Unselected
      </MenuItem>
    </>
  ),
}

export const DividersAndDense: Story = {
  render: () => (
    <>
      <MenuItem value="a" divider>
        Profile
      </MenuItem>
      <MenuItem value="b" divider>
        Settings
      </MenuItem>
      <MenuItem value="c" dense>
        Compact row
      </MenuItem>
      <MenuItem value="d" dense>
        Another compact row
      </MenuItem>
    </>
  ),
}

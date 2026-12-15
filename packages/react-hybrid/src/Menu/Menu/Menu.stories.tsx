import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { menuArgs, menuArgTypes, menuControls } from '@gild-ui/shared/stories/Menu'
import { Button } from '../../Button'
import { MenuItem } from '../../MenuItem'
import { MenuDivider } from '../MenuDivider'
import { Menu } from './Menu'
import type { MenuProps } from '../../../../react/src/Menu/Menu/Menu.types'

const meta: Meta<typeof Menu> = {
  title: 'Theme/Menu/Menu',
  component: Menu,
  tags: ['autodocs'],
  parameters: { layout: 'padded', controls: { include: menuControls } },
  args: menuArgs,
  argTypes: menuArgTypes,
}

export default meta
type Story = StoryObj<typeof Menu>

// A press of the trigger opens the list; on a phone a press beside it or the back button closes it.
export const Default: Story = {
  render: (args) => (
    <Menu {...args} trigger={<Button variant="outlined">Branch</Button>}>
      <MenuItem value="new" shortcut="Ctrl+B">
        New branch...
      </MenuItem>
      <MenuItem value="checkout" disabled note="Coming later">
        Checkout...
      </MenuItem>
      <MenuDivider />
      <MenuItem
        submenu={
          <>
            <MenuItem value="main">main</MenuItem>
            <MenuItem value="feat">feat/menu</MenuItem>
          </>
        }
      >
        Local branches
      </MenuItem>
    </Menu>
  ),
}

function Branches(args: Readonly<Partial<MenuProps>>) {
  const [branch, setBranch] = useState('main')
  return (
    <Menu
      {...args}
      trigger={<Button variant="outlined">{branch}</Button>}
      onSelect={(value) => setBranch(String(value))}
    >
      {['main', 'feat/menu', 'fix/tabs'].map((name) => (
        <MenuItem key={name} value={name} role="menuitemradio" selected={branch === name}>
          {name}
        </MenuItem>
      ))}
    </Menu>
  )
}

// The checked row is ticked, and focused first on the web.
export const CurrentChoice: Story = { render: (args) => <Branches {...args} /> }

import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  contextMenuArgs,
  contextMenuArgTypes,
  contextMenuControls,
} from '@gild-ui/shared/stories/Menu'
import { MenuItem } from '../../MenuItem'
import { Pressable } from '../../Pressable'
import { Typography } from '../../Typography'
import { MenuDivider } from '../MenuDivider'
import { ContextMenu } from './ContextMenu'

const meta: Meta<typeof ContextMenu> = {
  title: 'Theme/Menu/ContextMenu',
  component: ContextMenu,
  tags: ['autodocs'],
  parameters: { layout: 'padded', controls: { include: contextMenuControls } },
  args: { ...contextMenuArgs, 'aria-label': 'Canvas' },
  argTypes: contextMenuArgTypes,
}

export default meta
type Story = StoryObj<typeof ContextMenu>

// A right click (or the context-menu key) on the web, a long press on a phone, opens it where it was.
export const Default: Story = {
  render: (args) => (
    <ContextMenu
      {...args}
      target={
        <Pressable p={4} borderWidth={1} borderStyle="dashed" borderColor="divider">
          <Typography>Right click, or hold, here</Typography>
        </Pressable>
      }
    >
      <MenuItem value="cut">Cut</MenuItem>
      <MenuItem value="copy">Copy</MenuItem>
      <MenuDivider />
      <MenuItem value="paste">Paste</MenuItem>
    </ContextMenu>
  ),
}

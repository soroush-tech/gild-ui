import type { Meta, StoryObj } from '@storybook/react-vite'
import { drawerArgTypes, drawerControls } from '@gild-ui/shared/stories/Drawer'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Drawer } from './Drawer'
import { DrawerToggle } from './DrawerToggle'

const meta: Meta<typeof Drawer> = {
  title: 'Navigation/Drawer',
  component: Drawer,
  tags: ['autodocs'],
  parameters: { layout: 'centered', controls: { include: drawerControls } },
  args: { id: 'story-drawer' },
  argTypes: drawerArgTypes,
}

export default meta
type Story = StoryObj<typeof Drawer>

// The toggle opens it with no script on the web (the Popover API); a phone finds it by its id.
export const Default: Story = {
  render: (args) => (
    <>
      <DrawerToggle drawer={args.id}>Menu</DrawerToggle>
      <Drawer {...args}>
        <Flex flexDirection="column" gap={2} p={3}>
          <Typography variant="h6">Navigation</Typography>
          <DrawerToggle drawer={args.id} action="hide">
            Close
          </DrawerToggle>
        </Flex>
      </Drawer>
    </>
  ),
}

import type { Meta, StoryObj } from '@storybook/react-vite'
import { MenuList } from '../MenuList'
import { Paper } from '../../Paper'
import { menuItemsArgs, menuItemsArgTypes } from '@gild-ui/shared/stories/Menu'
import { MenuItems } from './MenuItems'

const meta: Meta<typeof MenuItems> = {
  title: 'Theme/Menu/MenuItems',
  component: MenuItems,
  tags: ['autodocs'],
  args: menuItemsArgs,
  parameters: {
    layout: 'padded',
    controls: { include: ['items'] },
  },
  argTypes: menuItemsArgTypes,
  decorators: [
    (Story) => (
      <Paper elevation={8} p={0} borderRadius="sm" width={240}>
        <MenuList aria-label="Branch">
          <Story />
        </MenuList>
      </Paper>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof MenuItems>

export const Default: Story = {}

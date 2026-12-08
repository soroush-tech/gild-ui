import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, type Component } from 'vue'
import { menuItemsArgs, menuItemsArgTypes } from '@gild-ui/shared/stories/Menu'
import { storyComponent } from '../testing/stories/renderExample'
import { Paper } from '../Paper'
import { MenuList } from './MenuList'
import { MenuItems } from './MenuItems'

const meta: Meta = {
  title: 'Theme/Menu/MenuItems',
  component: storyComponent(MenuItems),
  tags: ['autodocs'],
  args: menuItemsArgs,
  parameters: {
    layout: 'padded',
    controls: { include: ['items'] },
  },
  argTypes: menuItemsArgTypes,
  decorators: [
    (story: () => Component) => ({
      render: () =>
        h(Paper, { elevation: 8, p: 0, borderRadius: 'sm', width: 240 }, () =>
          h(MenuList, { 'aria-label': 'Branch' }, () => h(story()))
        ),
    }),
  ],
}

export default meta
type Story = StoryObj

export const Default: Story = {}

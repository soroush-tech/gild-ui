import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  tabScrollButtonArgs,
  tabScrollButtonArgTypes,
  tabScrollButtonControls,
} from '@gild-ui/shared/stories/TabScrollButton'
import { TabScrollButton } from './TabScrollButton'

const meta: Meta<typeof TabScrollButton> = {
  title: 'Theme/Tabs/TabScrollButton',
  component: TabScrollButton,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabScrollButtonControls },
  },
  args: { ...tabScrollButtonArgs, direction: 'end' },
  argTypes: tabScrollButtonArgTypes,
}

export default meta
type Story = StoryObj<typeof TabScrollButton>

export const Default: Story = {}

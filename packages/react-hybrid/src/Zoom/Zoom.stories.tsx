import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  transitionControls,
  transitionEasingArgTypes,
} from '@gild-ui/shared/stories/storiesTransition'
import { View } from '../View'
import { Zoom } from './Zoom'

const meta: Meta<typeof Zoom> = {
  title: 'Theme/Zoom',
  component: Zoom,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: [...transitionControls] },
  },
  args: { isShown: true },
  argTypes: transitionEasingArgTypes,
}

export default meta
type Story = StoryObj<typeof Zoom>

const surface = (
  <View p={3} bg="paper" borderRadius="md" width="12rem">
    Zoom
  </View>
)

export const Default: Story = {
  render: (args) => <Zoom {...args}>{surface}</Zoom>,
}

// Out of the tree until first shown, and again once out.
export const Unmounted: Story = {
  args: { shouldMountOnEnter: true, shouldUnmountOnExit: true },
  render: (args) => <Zoom {...args}>{surface}</Zoom>,
}

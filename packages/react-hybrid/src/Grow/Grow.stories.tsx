import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  transitionControls,
  transitionEasingArgTypes,
} from '@gild-ui/shared/stories/storiesTransition'
import { View } from '../View'
import { Grow } from './Grow'

const meta: Meta<typeof Grow> = {
  title: 'Theme/Grow',
  component: Grow,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: [...transitionControls] },
  },
  args: { isShown: true },
  argTypes: transitionEasingArgTypes,
}

export default meta
type Story = StoryObj<typeof Grow>

const surface = (
  <View p={3} bg="paper" borderRadius="md" width="12rem">
    Grow
  </View>
)

export const Default: Story = {
  render: (args) => <Grow {...args}>{surface}</Grow>,
}

// Out of the tree until first shown, and again once out.
export const Unmounted: Story = {
  args: { shouldMountOnEnter: true, shouldUnmountOnExit: true },
  render: (args) => <Grow {...args}>{surface}</Grow>,
}

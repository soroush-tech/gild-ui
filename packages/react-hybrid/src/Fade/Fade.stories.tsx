import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  transitionControls,
  transitionEasingArgTypes,
} from '@gild-ui/shared/stories/storiesTransition'
import { View } from '../View'
import { Fade } from './Fade'

const meta: Meta<typeof Fade> = {
  title: 'Theme/Fade',
  component: Fade,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: [...transitionControls] },
  },
  args: { isShown: true },
  argTypes: transitionEasingArgTypes,
}

export default meta
type Story = StoryObj<typeof Fade>

const surface = (
  <View p={3} bg="paper" borderRadius="md" width="12rem">
    Fade
  </View>
)

export const Default: Story = {
  render: (args) => <Fade {...args}>{surface}</Fade>,
}

// Out of the tree until first shown, and again once out.
export const Unmounted: Story = {
  args: { shouldMountOnEnter: true, shouldUnmountOnExit: true },
  render: (args) => <Fade {...args}>{surface}</Fade>,
}

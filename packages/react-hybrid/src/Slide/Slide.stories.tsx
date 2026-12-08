import type { Meta, StoryObj } from '@storybook/react-vite'
import { slideArgTypes, slideControls } from '@gild-ui/shared/stories/Slide'
import { View } from '../View'
import { Slide } from './Slide'

const meta: Meta<typeof Slide> = {
  title: 'Theme/Slide',
  component: Slide,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: slideControls },
  },
  args: { isShown: true, direction: 'down' },
  argTypes: slideArgTypes,
}

export default meta
type Story = StoryObj<typeof Slide>

const surface = (
  <View p={3} bg="paper" borderRadius="md" width="12rem">
    Slide
  </View>
)

export const Default: Story = {
  render: (args) => <Slide {...args}>{surface}</Slide>,
}

// In from the left edge of the window: the right one, right to left.
export const FromTheLeft: Story = {
  args: { direction: 'left' },
  render: (args) => <Slide {...args}>{surface}</Slide>,
}

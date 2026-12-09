import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  circularProgressArgTypes,
  circularProgressControls,
} from '@gild-ui/shared/stories/CircularProgress'
import { Flex } from '../Flex'
import { CircularProgress } from './CircularProgress'

const meta: Meta<typeof CircularProgress> = {
  title: 'Theme/CircularProgress',
  component: CircularProgress,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: circularProgressControls },
  },
  argTypes: circularProgressArgTypes,
}

export default meta
type Story = StoryObj<typeof CircularProgress>

export const Default: Story = {
  args: { variant: 'indeterminate', color: 'primary', size: 40 },
}

export const Determinate: Story = {
  args: { variant: 'determinate', value: 70, color: 'primary', size: 40, showTrack: true },
}

export const Colors: Story = {
  render: () => (
    <Flex flexDirection="row" gap={3} alignItems="center">
      {(['primary', 'secondary', 'success', 'error', 'info', 'warning'] as const).map((color) => (
        <CircularProgress key={color} color={color} />
      ))}
    </Flex>
  ),
}

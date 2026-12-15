import type { Meta, StoryObj } from '@storybook/react-vite'
import { skeletonArgTypes, skeletonControls } from '@gild-ui/shared/stories/Skeleton'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Skeleton } from './Skeleton'

const meta: Meta<typeof Skeleton> = {
  title: 'Theme/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: skeletonControls },
  },
  argTypes: skeletonArgTypes,
}

export default meta
type Story = StoryObj<typeof Skeleton>

export const Text: Story = { args: { width: 240 } }

export const Variants: Story = {
  render: ({ animation }) => (
    <Flex flexDirection="row" gap={4} alignItems="center">
      <Skeleton variant="text" width={64} animation={animation} />
      <Skeleton variant="circular" width={64} height={64} animation={animation} />
      <Skeleton variant="rectangular" width={64} height={64} animation={animation} />
    </Flex>
  ),
}

export const Wave: Story = {
  args: { animation: 'wave', variant: 'rectangular', width: 240, height: 80 },
}

export const SizedByContent: Story = {
  render: () => (
    <Skeleton>
      <Typography variant="h3">A title that sizes it</Typography>
    </Skeleton>
  ),
}

import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  avatarArgTypes,
  avatarControls,
  avatarFallbackImageArgs,
  avatarFallbackInitialsArgs,
  avatarWithImageArgs,
  avatarWithRingArgs,
} from '@gild-ui/shared/stories/Avatar'
import { Flex } from '@gild-ui/react-core/Flex'
import { Typography } from '@gild-ui/react-core/Typography'
import { exampleArgs } from '../utils/test/renderExample'
import { Avatar } from './Avatar'
import { avatarCatalog } from '@gild-ui/core/catalog/entries'

const meta: Meta<typeof Avatar> = {
  title: 'Theme/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  args: {
    ...exampleArgs(avatarCatalog.example),
    ring: false,
  },
  parameters: {
    layout: 'padded',
    controls: { include: avatarControls },
  },
  argTypes: avatarArgTypes,
}

export default meta
type Story = StoryObj<typeof Avatar>

export const WithImage: Story = {
  args: avatarWithImageArgs,
}

export const FallbackImage: Story = {
  args: avatarFallbackImageArgs,
}

export const FallbackInitials: Story = {
  args: avatarFallbackInitialsArgs,
}

export const AllVariants: Story = {
  render: () => (
    <Flex flexDirection="row" gap={3} alignItems="center">
      {(['circular', 'rounded', 'square'] as const).map((v) => (
        <Flex key={v} alignItems="center" gap={1}>
          <Avatar variant={v} size="lg" bg="secondary">
            MS
          </Avatar>
          <Typography variant="caption" color="secondary" m={0}>
            {v}
          </Typography>
        </Flex>
      ))}
    </Flex>
  ),
}

export const AllSizes: Story = {
  render: () => (
    <Flex flexDirection="row" gap={3} alignItems="flex-end">
      {(['sm', 'md', 'lg', 'xl'] as const).map((s) => (
        <Flex key={s} alignItems="center" gap={1}>
          <Avatar size={s} bg="secondary">
            MS
          </Avatar>
          <Typography variant="caption" color="secondary" m={0}>
            {s}
          </Typography>
        </Flex>
      ))}
    </Flex>
  ),
}

export const WithRing: Story = {
  args: avatarWithRingArgs,
}

export const RingShapes: Story = {
  render: () => (
    <Flex flexDirection="row" gap={4} alignItems="center">
      {(['circular', 'rounded', 'square'] as const).map((v) => (
        <Flex key={v} alignItems="center" gap={1}>
          <Avatar ring variant={v} size="lg" bg="secondary">
            MS
          </Avatar>
          <Typography variant="caption" color="secondary" m={0}>
            {v}
          </Typography>
        </Flex>
      ))}
    </Flex>
  ),
}

export const RingVariants: Story = {
  render: () => (
    <Flex flexDirection="row" gap={4} alignItems="center">
      {(['light', 'primary', 'dark'] as const).map((c) => (
        <Flex key={c} alignItems="center" gap={1}>
          <Avatar ring ringColor={c} size="lg" bg="secondary">
            MS
          </Avatar>
          <Typography variant="caption" color="secondary" m={0}>
            {c}
          </Typography>
        </Flex>
      ))}
    </Flex>
  ),
}

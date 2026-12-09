import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { avatarCatalog } from '@gild-ui/core/catalog/entries'
import {
  avatarArgTypes,
  avatarControls,
  avatarFallbackImageArgs,
  avatarFallbackInitialsArgs,
  avatarWithImageArgs,
  avatarWithRingArgs,
} from '@gild-ui/shared/stories/Avatar'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Avatar } from './Avatar'

const meta: Meta = {
  title: 'Theme/Avatar',
  component: storyComponent(Avatar),
  tags: ['autodocs'],
  render: renderChildren(Avatar),
  args: {
    ...exampleArgs(avatarCatalog.example),
    ring: false,
  },
  parameters: {
    layout: 'padded',
    controls: { include: avatarControls },
  },
  argTypes: {
    ...avatarArgTypes,
    fallback: {
      ...avatarArgTypes.fallback,
      description:
        'Fallback image URL shown when `src` is absent. The default slot is shown when both are absent.',
    },
    children: {
      ...avatarArgTypes.children,
      description:
        'Fallback content rendered when no `src` is provided (initials, icon, etc.) - the default slot.',
    },
  },
}

export default meta
type Story = StoryObj

export const WithImage: Story = {
  args: avatarWithImageArgs,
}

export const FallbackImage: Story = {
  args: avatarFallbackImageArgs,
}

export const FallbackInitials: Story = {
  args: avatarFallbackInitialsArgs,
}

/** One labelled avatar - the label under it. */
const labelled = (key: string, avatar: Record<string, unknown>) =>
  h(Flex, { key, alignItems: 'center', gap: 1 }, () => [
    h(Avatar, avatar, () => 'MS'),
    h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => key),
  ])

export const AllVariants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 3, alignItems: 'center' }, () =>
        (['circular', 'rounded', 'square'] as const).map((v) =>
          labelled(v, { variant: v, size: 'lg', bg: 'secondary' })
        )
      ),
  }),
}

export const AllSizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 3, alignItems: 'flex-end' }, () =>
        (['sm', 'md', 'lg', 'xl'] as const).map((s) => labelled(s, { size: s, bg: 'secondary' }))
      ),
  }),
}

export const WithRing: Story = {
  args: avatarWithRingArgs,
}

export const RingShapes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'center' }, () =>
        (['circular', 'rounded', 'square'] as const).map((v) =>
          labelled(v, { ring: true, variant: v, size: 'lg', bg: 'secondary' })
        )
      ),
  }),
}

export const RingVariants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'center' }, () =>
        (['light', 'primary', 'dark'] as const).map((c) =>
          labelled(c, { ring: true, ringColor: c, size: 'lg', bg: 'secondary' })
        )
      ),
  }),
}

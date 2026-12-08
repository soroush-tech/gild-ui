import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { placeholderAvatar } from '@gild-ui/core/catalog'
import { avatarCatalog } from '@gild-ui/core/catalog/entries'
import { bg, m } from '../testing/stories/storiesArgs'
import {
  avatarSizeTokens,
  avatarVariantTokens,
  borderColorTokens,
  borderWidthTokens,
} from '../testing/stories/storiesOptions'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Avatar } from './Avatar'

const DEMO_IMG = placeholderAvatar
// The controls name the sources; the URLs behind them stay out of the table.
const SOURCES = { placeholder: DEMO_IMG, broken: 'broken.jpg' }
const sourceControl = {
  control: 'select' as const,
  options: Object.keys(SOURCES),
  mapping: SOURCES,
}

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
    controls: {
      include: [
        'src',
        'srcSet',
        'fallback',
        'alt',
        'children',
        'variant',
        'size',
        'ring',
        'ringColor',
        'ringWidth',
        'bg',
        'm',
      ],
    },
  },
  argTypes: {
    src: {
      ...sourceControl,
      description: 'Primary image URL.',
      table: { category: 'Content' },
    },
    srcSet: {
      control: 'text',
      description: 'Responsive image URLs - used as the primary source when `src` is absent.',
      table: { category: 'Content' },
    },
    fallback: {
      ...sourceControl,
      description:
        'Fallback image URL shown when `src` is absent. The default slot is shown when both are absent.',
      table: { category: 'Content' },
    },
    alt: {
      control: 'text',
      description: 'Alt text for the image, required for accessibility.',
      table: { category: 'Content' },
    },
    children: {
      control: 'text',
      description:
        'Fallback content rendered when no `src` is provided (initials, icon, etc.) - the default slot.',
      table: { category: 'Content' },
    },
    variant: {
      control: { type: 'inline-radio' },
      options: avatarVariantTokens,
      description: 'Shape of the avatar container.',
      table: { category: 'Layout', defaultValue: { summary: 'circular' } },
    },
    size: {
      control: { type: 'inline-radio' },
      options: avatarSizeTokens,
      description:
        'Preset size - resolves against theme.space (small=32px, medium=40px, large=48px).',
      table: { category: 'Layout', defaultValue: { summary: 'medium' } },
    },
    ring: {
      control: 'boolean',
      description: 'Adds a CSS outline ring around the avatar.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    ringColor: {
      control: { type: 'select' },
      options: borderColorTokens,
      description: 'Ring color - resolves against theme.border.',
      table: { category: 'Visual' },
    },
    ringWidth: {
      control: { type: 'select' },
      options: borderWidthTokens,
      description: 'Ring width - resolves against theme.borderWidths.',
      table: { category: 'Visual' },
    },
    bg,
    m,
  },
}

export default meta
type Story = StoryObj

export const WithImage: Story = {
  args: {
    src: 'placeholder',
    alt: 'Soroush logo',
    variant: 'circular',
    size: 'md',
  },
}

export const FallbackImage: Story = {
  args: {
    fallback: 'placeholder',
    alt: 'Fallback image',
    variant: 'circular',
    size: 'md',
  },
}

export const FallbackInitials: Story = {
  args: {
    children: 'MS',
    variant: 'circular',
    size: 'md',
    bg: 'secondary',
  },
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
  args: {
    src: 'placeholder',
    alt: 'Soroush logo',
    variant: 'circular',
    size: 'lg',
    ring: true,
  },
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

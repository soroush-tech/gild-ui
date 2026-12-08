import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { placeholderImage } from '@gild-ui/core/catalog'
import { skeletonCatalog } from '@gild-ui/core/catalog/entries'
import { m, width, height, borderRadius } from '../testing/stories/storiesArgs'
import { skeletonVariantTokens, skeletonAnimationTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Avatar } from '../Avatar'
import { Card } from '../Card'
import { Flex } from '../Flex'
import { Grid } from '../Grid'
import { Image } from '../Image'
import { Paper } from '../Paper'
import { Typography } from '../Typography'
import { View } from '../View'
import { Skeleton } from './Skeleton'
import type { SkeletonProps } from './Skeleton.types'

const MEDIA_SIZES = '(min-width: 640px) min(30vw, 400px), 100vw'

// Story-local stand-in for an app's responsive `?as=picture` import - the package has no image
// pipeline, so the "loaded" card shows the catalog's neutral picture.
const portrait = { sources: {} as Record<string, string>, img: { src: placeholderImage } }

type Animation = SkeletonProps['animation']
// The args the stories below read: the `animation` control drives every skeleton they draw.
type SkeletonArgs = { animation?: Animation }

const meta: Meta = {
  title: 'Theme/Skeleton',
  component: storyComponent(Skeleton),
  tags: ['autodocs'],
  render: renderChildren(Skeleton),
  args: exampleArgs(skeletonCatalog.example),
  parameters: {
    layout: 'padded',
    controls: {
      include: ['variant', 'borderRadius', 'animation', 'width', 'height', 'children', 'm'],
    },
  },
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: skeletonVariantTokens,
      description: 'Shape of the placeholder.',
      table: { category: 'Layout', defaultValue: { summary: 'text' } },
    },
    animation: {
      control: { type: 'select' },
      options: skeletonAnimationTokens,
      description: 'Loading animation - `false` disables it.',
      table: { category: 'Behavior', defaultValue: { summary: 'pulse' } },
    },
    children: {
      control: 'text',
      description: 'Content to infer width and height from - rendered invisibly; the default slot.',
      table: { category: 'Content' },
    },
    borderRadius,
    width,
    height,
    m,
  },
}

export default meta
type Story = StoryObj

export const Text: Story = {
  args: { width: 240 },
}

export const Variants: Story = {
  render: (args: SkeletonArgs) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'center' }, () =>
        skeletonVariantTokens.map((v) =>
          h(Flex, { key: v, flexDirection: 'column', gap: 1, alignItems: 'center' }, () => [
            h(Skeleton, {
              variant: v,
              width: 64,
              height: v === 'text' ? undefined : 64,
              animation: args.animation,
            }),
            h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => v),
          ])
        )
      ),
  }),
}

export const Animations: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        skeletonAnimationTokens.map((a) =>
          h(Flex, { key: String(a), flexDirection: 'column', gap: 1 }, () => [
            h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () =>
              a === false ? 'false (none)' : a
            ),
            h(Skeleton, {
              variant: 'rectangular',
              borderRadius: 'md',
              width: '100%',
              height: 24,
              animation: a,
            }),
          ])
        )
      ),
  }),
}

// Different-sized skeletons share one viewport-anchored wave - the shimmer stays in sync.
export const WaveInSync: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2 }, () =>
        ['90%', '40%', '65%'].map((w) =>
          h(Skeleton, {
            variant: 'rectangular',
            borderRadius: 'md',
            width: w,
            height: 20,
            animation: 'wave',
          })
        )
      ),
  }),
}

export const InferredFromChildren: Story = {
  render: (args: SkeletonArgs) => ({
    render: () =>
      h(Skeleton, { animation: args.animation }, () =>
        h(Typography, { variant: 'h3', m: 0 }, () => 'Loading title')
      ),
  }),
}

export const MediaCard: Story = {
  render: (args: SkeletonArgs) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, alignItems: 'center' }, () => [
        h(Skeleton, { variant: 'circular', width: 40, height: 40, animation: args.animation }),
        h(Flex, { flexDirection: 'column', gap: 1, flex: 1 }, () => [
          h(Skeleton, { variant: 'text', width: '60%', animation: args.animation }),
          h(Skeleton, { variant: 'text', width: '40%', animation: args.animation }),
        ]),
      ]),
  }),
}

// Paper surface with an author row, cover image, and body lines. `animation` is threaded
// into every skeleton so the Storybook control drives the whole card at once.
const PostCardSkeleton = ({ animation }: { animation?: Animation }) =>
  h(Paper, { flexDirection: 'column', gap: 2, p: 3, width: '100%' }, () => [
    h(Flex, { flexDirection: 'row', gap: 2, alignItems: 'center' }, () => [
      h(Skeleton, { variant: 'circular', width: 44, height: 44, animation }),
      h(Flex, { flexDirection: 'column', gap: 1, flex: 1 }, () => [
        h(Skeleton, { variant: 'text', width: '55%', animation }),
        h(Skeleton, { variant: 'text', width: '35%', animation }),
      ]),
    ]),
    h(Skeleton, {
      variant: 'rectangular',
      borderRadius: 'md',
      width: '100%',
      height: 400,
      animation,
    }),
    h(Flex, { flexDirection: 'column', gap: 1 }, () => [
      h(Skeleton, { variant: 'text', width: '90%', animation }),
      h(Skeleton, { variant: 'text', width: '80%', animation }),
    ]),
  ])

// The real, loaded card built from our design system - same layout the skeleton stands in for.
const RealPostCard = () =>
  h(Card, { variant: 'paper', flexDirection: 'column', gap: 2, p: 3, width: '100%' }, () => [
    h(Flex, { flexDirection: 'row', gap: 2, alignItems: 'center' }, () => [
      h(Avatar, { size: 'md', bg: 'secondary' }, () => 'MS'),
      h(Flex, { flexDirection: 'column', gap: 0 }, () => [
        h(Typography, { variant: 'subtitle2', m: 0 }, () => 'Masoud Soroush'),
        h(Typography, { variant: 'caption', color: 'secondary', m: 1 }, () => '@soroush'),
      ]),
    ]),
    h(View, { borderRadius: 'md', overflow: 'hidden', width: '100%', height: 400 }, () =>
      h('picture', null, [
        ...Object.entries(portrait.sources).map(([format, srcSet]) =>
          h('source', { key: format, srcset: srcSet, type: `image/${format}`, sizes: MEDIA_SIZES })
        ),
        h(Image, {
          src: portrait.img.src,
          sizes: MEDIA_SIZES,
          alt: 'Portrait of Masoud Soroush, Principal Software Engineer',
          width: '100%',
          objectFit: 'cover',
          borderRadius: 'md',
        }),
      ])
    ),
    h(
      Typography,
      { variant: 'body2', color: 'secondary', m: 0 },
      () =>
        'Building a design system from the ground up tokens, primitives, and the craft behind consistent, accessible components.'
    ),
  ])

// The skeleton next to the real design-system card it stands in for.
export const PostCard: Story = {
  render: (args: SkeletonArgs) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'flex-start', flexWrap: 'wrap' }, () => [
        h(Flex, { flexDirection: 'column', gap: 1, width: 360 }, () => [
          h(Typography, { variant: 'overline', color: 'secondary', m: 0 }, () => 'Loading'),
          h(PostCardSkeleton, { animation: args.animation }),
        ]),
        h(Flex, { flexDirection: 'column', gap: 1, width: 360 }, () => [
          h(Typography, { variant: 'overline', color: 'secondary', m: 0 }, () => 'Loaded'),
          h(RealPostCard),
        ]),
      ]),
  }),
}

// A feed of post-card skeletons on a 6:3 grid (2fr 1fr) - two cards per row.
export const PostCardGrid: Story = {
  render: (args: SkeletonArgs) => ({
    render: () =>
      h(Grid, { gridTemplateColumns: '2fr 1fr', gap: 3 }, () =>
        Array.from({ length: 4 }, (_, i) =>
          h(PostCardSkeleton, { key: i, animation: args.animation })
        )
      ),
  }),
}

// The skeletons beside what they stand in for, as an app's showcase puts them: pulse, wave, and
// the loaded row they hold the place of, on a card.
const LoadingColumn = ({ label, animation }: { label: string; animation: 'pulse' | 'wave' }) =>
  h(Flex, { flex: '1', gap: 1 }, () => [
    h(Typography, { variant: 'overline', color: 'secondary', m: 0 }, () => label),
    h(Flex, { flexDirection: 'row', gap: 3, alignItems: 'center', mb: 2 }, () => [
      h(Skeleton, { animation, variant: 'circular', width: 40, height: 40 }),
      h(Flex, { flex: '1', gap: 1 }, () => [
        h(Skeleton, { animation, width: '60%' }),
        h(Skeleton, { animation, width: '40%' }),
      ]),
    ]),
    h(Skeleton, {
      animation,
      variant: 'rectangular',
      width: '100%',
      height: 200,
      borderRadius: 'md',
    }),
  ])

export const LoadingCard: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    render: () =>
      h(
        Card,
        {
          variant: 'bracketBox',
          elevation: 0,
          p: 4,
          title: 'Skeleton',
          caption:
            'Placeholders in two animations: pulse fades every skeleton together, wave sweeps one shimmer across the page. The last column is the loaded content they stand in for.',
        },
        () =>
          h(Flex, { flexDirection: ['column', 'row'], gap: 4 }, () => [
            h(LoadingColumn, { label: 'Pulse', animation: 'pulse' }),
            h(LoadingColumn, { label: 'Wave', animation: 'wave' }),
            h(Flex, { flex: '1', gap: 1 }, () => [
              h(Typography, { variant: 'overline', color: 'secondary', m: 0 }, () => 'Loaded'),
              h(Flex, { flexDirection: 'row', gap: 3, alignItems: 'center', mb: 2 }, () => [
                h(
                  Avatar,
                  { variant: 'circular', size: 'md', bg: 'secondary', alt: 'User' },
                  () => 'U'
                ),
                h(Flex, { gap: 0.5 }, () => [
                  h(Typography, { variant: 'body2', m: 0 }, () => 'User Name'),
                  h(
                    Typography,
                    { variant: 'caption', color: 'secondary', m: 0 },
                    () => 'Product designer'
                  ),
                ]),
              ]),
              h(Image, {
                src: placeholderImage,
                alt: 'A picture',
                width: '100%',
                height: '200px',
                objectFit: 'cover',
                borderRadius: 'md',
              }),
            ]),
          ])
      ),
  }),
}

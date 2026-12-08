import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { bg, cursor, height, m, opacity, p, width } from '../testing/stories/storiesArgs'
import { borderRadiiTokens } from '../testing/stories/storiesOptions'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Paper } from './Paper'

const meta: Meta = {
  title: 'Theme/Paper',
  component: storyComponent(Paper),
  tags: ['autodocs'],
  render: renderChildren(Paper),
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'children',
        'elevation',
        'bg',
        'borderRadius',
        'aspectRatio',
        'transition',
        'opacity',
        'cursor',
        'm',
        'p',
        'width',
        'height',
      ],
    },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Content rendered inside the surface - the default slot.',
      table: { category: 'Content' },
    },
    elevation: {
      control: { type: 'range', min: 0, max: 24, step: 1 },
      description: 'Shadow depth - 0 (flat) to 24 (highest). Resolves to theme.shadows[n].',
      table: { category: 'Visual', defaultValue: { summary: '1' } },
    },
    bg,
    borderRadius: {
      control: { type: 'inline-radio' },
      options: borderRadiiTokens,
      description: 'Border radius - resolves from theme.radii.',
      table: { category: 'Visual', defaultValue: { summary: 'md' } },
    },
    aspectRatio: {
      control: 'text',
      description: 'CSS aspect-ratio for fixed-ratio surfaces (e.g. "16/9", "1").',
      table: { category: 'Layout' },
    },
    transition: {
      control: 'text',
      description: 'CSS transition for surface animations (e.g. "box-shadow 0.3s ease").',
      table: { category: 'Visual' },
    },
    opacity,
    cursor,
    m,
    p,
    width,
    height,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: {
    elevation: 1,
    p: 3,
    width: '320px',
    children: 'A surface with default elevation, background, and border radius.',
  },
}

export const Elevations: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', flexWrap: 'wrap', gap: 3 }, () =>
        ([0, 1, 2, 4, 8, 16, 24] as const).map((n) =>
          h(Paper, { key: n, elevation: n, p: 3, width: '120px' }, () => [
            h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => 'elevation'),
            h(Typography, { variant: 'body2', m: 0 }, () => String(n)),
          ])
        )
      ),
  }),
}

export const BackgroundTokens: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', flexWrap: 'wrap', gap: 3 }, () =>
        (['paper', 'primary', 'secondary', 'modal'] as const).map((bg) =>
          h(Paper, { key: bg, bg, elevation: 2, p: 3, width: '140px' }, () => [
            h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => 'bg'),
            h(Typography, { variant: 'body2', m: 0 }, () => bg),
          ])
        )
      ),
  }),
}

export const AspectRatio: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', flexWrap: 'wrap', gap: 3 }, () =>
        (['1', '4/3', '16/9'] as const).map((ratio) =>
          h(Paper, { key: ratio, elevation: 2, aspectRatio: ratio, width: '160px' }, () =>
            h(Flex, { height: '100%', alignItems: 'center', justifyContent: 'center' }, () =>
              h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => ratio)
            )
          )
        )
      ),
  }),
}

export const Composed: Story = {
  render: () => ({
    render: () =>
      h(Paper, { elevation: 3, p: 4, width: '320px' }, () =>
        h(Flex, { flexDirection: 'column', gap: 2 }, () => [
          h(Typography, { variant: 'h5', m: 0 }, () => 'Card Title'),
          h(
            Typography,
            { variant: 'body2', color: 'secondary', m: 0 },
            () =>
              'Compose Flex or Grid inside Paper for layout. Paper intentionally has no flex or grid props.'
          ),
        ])
      ),
  }),
}

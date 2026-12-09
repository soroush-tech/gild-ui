import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { paperArgTypes, paperControls, paperDefaultArgs } from '@gild-ui/shared/stories/Paper'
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
    controls: { include: paperControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Content rendered inside the surface - the default slot.',
      table: { category: 'Content' },
    },
    ...paperArgTypes,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: paperDefaultArgs,
}

// One elevation: a surface that deep, named.
const elevationTile = (n: 0 | 1 | 2 | 4 | 8 | 16 | 24) =>
  h(Paper, { key: n, elevation: n, p: 3, width: '120px' }, () => [
    h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => 'elevation'),
    h(Typography, { variant: 'body2', m: 0 }, () => String(n)),
  ])

export const Elevations: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', flexWrap: 'wrap', gap: 3 }, () =>
        ([0, 1, 2, 4, 8, 16, 24] as const).map(elevationTile)
      ),
  }),
}

// One background: a surface of it, named.
const backgroundTile = (bg: 'paper' | 'primary' | 'secondary' | 'modal') =>
  h(Paper, { key: bg, bg, elevation: 2, p: 3, width: '140px' }, () => [
    h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => 'bg'),
    h(Typography, { variant: 'body2', m: 0 }, () => bg),
  ])

export const BackgroundTokens: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', flexWrap: 'wrap', gap: 3 }, () =>
        (['paper', 'primary', 'secondary', 'modal'] as const).map(backgroundTile)
      ),
  }),
}

// One ratio: a surface of that shape, its ratio in the middle.
const ratioTile = (ratio: string) =>
  h(Paper, { key: ratio, elevation: 2, aspectRatio: ratio, width: '160px' }, () =>
    h(Flex, { height: '100%', alignItems: 'center', justifyContent: 'center' }, () =>
      h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => ratio)
    )
  )

export const AspectRatio: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', flexWrap: 'wrap', gap: 3 }, () =>
        (['1', '4/3', '16/9'] as const).map(ratioTile)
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

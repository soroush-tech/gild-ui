import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { expect, within } from 'storybook/test'
import { storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { View } from '../View'
import { Direction } from '.'

// `@gild-ui/react` has no stories of its `Direction`. Here an area keeps a direction of its own,
// whatever the toolbar's Direction is: try both, and the rtl() plugin on and off.
interface Args {
  dir: 'ltr' | 'rtl'
}

const meta: Meta<Args> = {
  title: 'Theme/Direction',
  component: storyComponent(Direction),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'An area in a direction of its own: `<div dir="...">` whose class has `display: contents`, so it takes no space and changes no layout. With the `rtl()` plugin every class inside follows it; without it, only what is written with logical properties or `dir({ ltr, rtl })`.',
      },
    },
    controls: { include: ['dir'] },
  },
  args: { dir: 'rtl' },
  argTypes: {
    dir: {
      control: { type: 'inline-radio' },
      options: ['ltr', 'rtl'],
      description: 'The direction of what it holds: its `dir` attribute.',
      table: { category: 'Layout', type: { summary: "'ltr' | 'rtl'" } },
    },
  },
}

export default meta
type Story = StoryObj<Args>

const row = () =>
  h(Flex, { flexDirection: 'row', gap: 2 }, () =>
    [1, 2, 3].map((n) =>
      h(View, { key: n, p: 2, bg: 'secondary', borderRadius: 'sm', width: '4rem' }, () => String(n))
    )
  )

export const Default: Story = {
  render: (args) => ({
    render: () =>
      h(Direction, { dir: args.dir, 'data-testid': 'area' }, () =>
        h(Flex, { gap: 2 }, () => [
          row(),
          h(
            Typography,
            { variant: 'body2', m: 0 },
            () => 'The first item is at the start of the row, which is the right in right to left.'
          ),
        ])
      ),
  }),
  play: async ({ canvasElement, args }) => {
    const area = await within(canvasElement).findByTestId('area')
    await expect(area).toHaveAttribute('dir', args.dir)
  },
}

// A code sample stays left to right inside an area that is right to left.
export const Nested: Story = {
  render: () => ({
    render: () =>
      h(Direction, { dir: 'rtl' }, () =>
        h(Flex, { gap: 2 }, () => [
          row(),
          h(Direction, { dir: 'ltr' }, () =>
            h(
              View,
              { as: 'pre', p: 2, m: 0, bg: 'paper', borderRadius: 'sm' },
              () => 'const total = price * quantity'
            )
          ),
        ])
      ),
  }),
}

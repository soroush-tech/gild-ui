import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { m } from '../testing/stories/storiesArgs'
import {
  circularProgressColorTokens,
  circularProgressEasingTokens,
  circularProgressVariantTokens,
} from '../testing/stories/storiesOptions'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { CircularProgress } from './CircularProgress'

const meta: Meta = {
  title: 'Theme/CircularProgress',
  component: storyComponent(CircularProgress),
  tags: ['autodocs'],
  render: renderChildren(CircularProgress),
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'variant',
        'color',
        'size',
        'thickness',
        'value',
        'min',
        'max',
        'disableShrink',
        'spinning',
        'easing',
        'showTrack',
        'm',
      ],
    },
  },
  argTypes: {
    variant: {
      control: { type: 'inline-radio' },
      options: circularProgressVariantTokens,
      description: 'Visual variant - looping animation or value-driven arc.',
      table: { category: 'Visual', defaultValue: { summary: 'indeterminate' } },
    },
    color: {
      control: { type: 'select' },
      options: circularProgressColorTokens,
      description:
        'Stroke color - resolves to `theme.palette[color].main`; `"inherit"` uses `currentColor`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    size: {
      control: { type: 'number' },
      description: 'Width and height in px (number) or raw CSS unit (string).',
      table: { category: 'Visual', defaultValue: { summary: '40' } },
    },
    thickness: {
      control: { type: 'number', min: 1, max: 10, step: 0.2 },
      description: 'SVG stroke width in viewBox user units.',
      table: { category: 'Visual', defaultValue: { summary: '3.6' } },
    },
    value: {
      control: { type: 'number' },
      description: 'Progress value for the `"determinate"` variant (clamped between min and max).',
      table: { category: 'Progress' },
    },
    min: {
      control: { type: 'number' },
      description: 'Minimum value for the `"determinate"` variant.',
      table: { category: 'Progress', defaultValue: { summary: '0' } },
    },
    max: {
      control: { type: 'number' },
      description: 'Maximum value for the `"determinate"` variant.',
      table: { category: 'Progress', defaultValue: { summary: '100' } },
    },
    disableShrink: {
      control: 'boolean',
      description: 'Disables the stroke shrink/expand keyframe animation (`"indeterminate"` only).',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    spinning: {
      control: 'boolean',
      description:
        'Applies rotation animation to `"determinate"` - arc length reflects `value` while the spinner still rotates.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    easing: {
      control: { type: 'inline-radio' },
      options: circularProgressEasingTokens,
      description: 'Timing function for the rotation animation.',
      table: { category: 'Visual', defaultValue: { summary: 'linear' } },
    },
    showTrack: {
      control: 'boolean',
      description: 'Renders a faint full-ring track behind the progress arc.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    m,
  },
}

export default meta
type Story = StoryObj

const caption = (text: string, props: Record<string, unknown> = {}) =>
  h(Typography, { variant: 'caption', color: 'secondary', m: 0, ...props }, () => text)

const labelled = (key: string | number, progress: Record<string, unknown>, label: string) =>
  h(Flex, { key, flexDirection: 'column', alignItems: 'center', gap: 1 }, () => [
    h(CircularProgress, progress),
    caption(label),
  ])

export const Default: Story = {
  args: {
    variant: 'indeterminate',
    color: 'primary',
    size: 40,
  },
}

export const Determinate: Story = {
  args: {
    variant: 'determinate',
    value: 70,
    color: 'primary',
    size: 40,
  },
}

export const SpinningDeterminate: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'center' }, () =>
        ([25, 50, 75] as const).map((value) =>
          labelled(value, { variant: 'determinate', value, spinning: true, size: 48 }, `${value}%`)
        )
      ),
  }),
}

export const Colors: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['primary', 'secondary', 'success', 'error', 'info', 'warning'] as const).map((color) =>
          h(Flex, { key: color, flexDirection: 'row', gap: 2, alignItems: 'center' }, () => [
            caption(color, { width: '6rem', flexShrink: 0 }),
            h(CircularProgress, { showTrack: true, color, size: 32 }),
            h(CircularProgress, {
              showTrack: true,
              variant: 'determinate',
              value: 65,
              color,
              size: 32,
            }),
          ])
        )
      ),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 3, alignItems: 'end', flexWrap: 'wrap' }, () =>
        ([16, 24, 40, 64, 80] as const).map((size) => labelled(size, { size }, `${size}px`))
      ),
  }),
}

export const Thickness: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 3, alignItems: 'center', flexWrap: 'wrap' }, () =>
        ([1, 2, 3.6, 6, 10] as const).map((thickness) =>
          labelled(thickness, { thickness, size: 48 }, String(thickness))
        )
      ),
  }),
}

export const ShowTrack: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'center', flexWrap: 'wrap' }, () => [
        labelled('indeterminate', { showTrack: true, size: 48 }, 'indeterminate'),
        labelled(
          'determinate',
          { variant: 'determinate', value: 65, showTrack: true, size: 48 },
          'determinate 65%'
        ),
      ]),
  }),
}

export const Easing: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'center', flexWrap: 'wrap' }, () =>
        (['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out'] as const).map((easing) =>
          labelled(easing, { easing, size: 48 }, easing)
        )
      ),
  }),
}

export const CustomRange: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (
          [
            { value: 3, min: 0, max: 10, label: '3 of 10' },
            { value: 120, min: 0, max: 200, label: '120 of 200' },
            { value: 7, min: 5, max: 15, label: '7 of 5-15' },
          ] as const
        ).map(({ value, min, max, label }) =>
          h(Flex, { key: label, flexDirection: 'row', gap: 2, alignItems: 'center' }, () => [
            h(CircularProgress, {
              variant: 'determinate',
              value,
              min,
              max,
              showTrack: true,
              size: 48,
            }),
            caption(label),
          ])
        )
      ),
  }),
}

export const SpinningWithTrack: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'center', flexWrap: 'wrap' }, () =>
        ([25, 50, 75, 90] as const).map((value) =>
          labelled(
            value,
            {
              variant: 'determinate',
              value,
              spinning: true,
              showTrack: true,
              size: 56,
              thickness: 5,
            },
            `${value}%`
          )
        )
      ),
  }),
}

export const DisableShrink: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'center' }, () => [
        labelled('default', {}, 'default'),
        labelled('disableShrink', { disableShrink: true }, 'disableShrink'),
      ]),
  }),
}

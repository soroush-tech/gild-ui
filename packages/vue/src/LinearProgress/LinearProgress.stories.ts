import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, onBeforeUnmount, onMounted, ref } from 'vue'
import { m } from '../testing/stories/storiesArgs'
import {
  linearProgressColorTokens,
  linearProgressEasingTokens,
  linearProgressVariantTokens,
} from '../testing/stories/storiesOptions'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { LinearProgress } from './LinearProgress'

const meta: Meta = {
  title: 'Theme/LinearProgress',
  component: storyComponent(LinearProgress),
  tags: ['autodocs'],
  render: renderChildren(LinearProgress),
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'variant',
        'color',
        'thickness',
        'value',
        'buffer',
        'valueBuffer',
        'min',
        'max',
        'spinning',
        'easing',
        'showTrack',
        'round',
        'm',
      ],
    },
  },
  argTypes: {
    variant: {
      control: { type: 'inline-radio' },
      options: linearProgressVariantTokens,
      description: 'Visual variant - looping animation, value-driven bar, or reversed loop.',
      table: { category: 'Visual', defaultValue: { summary: 'indeterminate' } },
    },
    color: {
      control: { type: 'select' },
      options: linearProgressColorTokens,
      description:
        'Bar color - resolves to `theme.palette[color].main`; `"inherit"` uses `currentColor`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    thickness: {
      control: { type: 'number' },
      description: 'Bar height in px (number) or raw CSS unit (string).',
      table: { category: 'Visual', defaultValue: { summary: '4' } },
    },
    value: {
      control: { type: 'number' },
      description: 'Progress value for the `"determinate"` variant (clamped between min and max).',
      table: { category: 'Progress' },
    },
    buffer: {
      control: 'boolean',
      description:
        'Renders a buffer bar driven by `valueBuffer` behind a `"determinate"` bar, with a dotted leading edge.',
      table: { category: 'Progress', defaultValue: { summary: 'false' } },
    },
    valueBuffer: {
      control: { type: 'number' },
      description: 'Buffer value when `buffer` is set (clamped between min and max).',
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
    spinning: {
      control: 'boolean',
      description:
        'Sends the value-length segment travelling along a `"determinate"` track, wrapping past the end back to the beginning.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    easing: {
      control: { type: 'inline-radio' },
      options: linearProgressEasingTokens,
      description: 'Timing function for the value transition and the `spinning` travel.',
      table: { category: 'Visual', defaultValue: { summary: 'linear' } },
    },
    showTrack: {
      control: 'boolean',
      description: 'Renders the faint track behind the bars (dotted edge when `buffer` is set).',
      table: { category: 'Visual', defaultValue: { summary: 'true' } },
    },
    round: {
      control: 'boolean',
      description: "Rounds the bar's corners into a pill shape.",
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    m,
  },
}

export default meta
type Story = StoryObj

const caption = (text: string) =>
  h(
    Typography,
    { variant: 'caption', color: 'secondary', width: '6rem', flexShrink: 0, m: 0 },
    () => text
  )

const row = (key: string | number, label: string, progress: Record<string, unknown>) =>
  h(Flex, { key, flexDirection: 'row', gap: 2, alignItems: 'center' }, () => [
    caption(label),
    h(LinearProgress, progress),
  ])

export const Default: Story = {
  args: {
    variant: 'indeterminate',
    color: 'primary',
  },
}

export const Determinate: Story = {
  args: {
    variant: 'determinate',
    value: 70,
    color: 'primary',
  },
}

export const Buffer: Story = {
  args: {
    variant: 'determinate',
    buffer: true,
    value: 40,
    valueBuffer: 70,
    color: 'primary',
  },
}

export const Query: Story = {
  args: {
    variant: 'query',
    color: 'primary',
  },
}

export const SpinningDeterminate: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        ([25, 50, 75] as const).map((value) =>
          row(value, `${value}%`, { variant: 'determinate', value, spinning: true })
        )
      ),
  }),
}

export const Colors: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['primary', 'secondary', 'success', 'error', 'info', 'warning'] as const).map((color) =>
          row(color, color, { variant: 'determinate', value: 65, color })
        )
      ),
  }),
}

export const Thickness: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        ([2, 4, 8, 12] as const).map((thickness) =>
          row(thickness, `${thickness}px`, { variant: 'determinate', value: 65, thickness })
        )
      ),
  }),
}

export const Easing: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out'] as const).map((easing) =>
          row(easing, easing, { variant: 'determinate', value: 65, spinning: true, easing })
        )
      ),
  }),
}

export const Rounded: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        ([4, 8, 12] as const).map((thickness) =>
          row(thickness, `${thickness}px`, {
            variant: 'determinate',
            value: 65,
            thickness,
            round: true,
          })
        )
      ),
  }),
}

export const WithoutTrack: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () => [
        row('with track', 'with track', { variant: 'determinate', value: 65 }),
        row('without', 'without', { variant: 'determinate', value: 65, showTrack: false }),
      ]),
  }),
}

// A value that steps on a timer from `start` to 100 and starts again, while the story is mounted.
const animatedProgress = (start: number, step: number, intervalMs: number) => {
  const progress = ref(start)
  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => {
    timer = setInterval(() => {
      progress.value = progress.value >= 100 ? start : progress.value + step
    }, intervalMs)
  })
  onBeforeUnmount(() => clearInterval(timer))
  return progress
}

/** Live determinate bar - `value` updates on a timer and the bar transitions to it. */
export const DeterminateAnimated: Story = {
  render: () => ({
    setup() {
      const progress = animatedProgress(10, 10, 800)
      return () =>
        h(LinearProgress, {
          variant: 'determinate',
          value: progress.value,
          'aria-label': 'Export data',
        })
    },
  }),
}

/** Live buffer mode - `valueBuffer` stays ahead of `value` as both advance. */
export const BufferAnimated: Story = {
  render: () => ({
    setup() {
      const progress = animatedProgress(10, 10, 800)
      return () =>
        h(LinearProgress, {
          variant: 'determinate',
          buffer: true,
          value: progress.value,
          valueBuffer: Math.min(progress.value + 20, 100),
          'aria-label': 'Loading data',
        })
    },
  }),
}

/** Progress value displayed alongside the bar. */
export const WithLabel: Story = {
  render: () => ({
    setup() {
      const progress = animatedProgress(20, 10, 800)
      return () =>
        h(Flex, { flexDirection: 'column', gap: 1 }, () => [
          h(
            Typography,
            { variant: 'body2', color: 'secondary', m: 0 },
            () => 'Uploading photos...'
          ),
          h(Flex, { flexDirection: 'row', alignItems: 'center', gap: 2 }, () => [
            h(LinearProgress, {
              variant: 'determinate',
              value: progress.value,
              'aria-label': 'Uploading photos',
            }),
            h(
              Typography,
              { variant: 'caption', color: 'secondary', m: 0, flexShrink: 0 },
              () => `${Math.round(progress.value)}%`
            ),
          ]),
        ])
    },
  }),
}

const ELEVATOR_FLOORS = ['Ground floor', 'First floor', 'Second floor', 'Third floor'] as const

/**
 * By default assistive technology reads the progress value as a percentage.
 * Use `aria-valuetext` when the value does not represent a percentage.
 */
export const CustomValueText: Story = {
  render: () => ({
    setup() {
      const floor = ref(0)
      let timer: ReturnType<typeof setInterval> | undefined
      onMounted(() => {
        timer = setInterval(() => {
          floor.value = (floor.value + 1) % ELEVATOR_FLOORS.length
        }, 1200)
      })
      onBeforeUnmount(() => clearInterval(timer))
      return () =>
        h(Flex, { flexDirection: 'column', gap: 1 }, () => [
          h(
            Typography,
            { variant: 'body2', color: 'secondary', m: 0 },
            () => `Elevator status: ${ELEVATOR_FLOORS[floor.value]}`
          ),
          h(LinearProgress, {
            variant: 'determinate',
            value: (floor.value / (ELEVATOR_FLOORS.length - 1)) * 100,
            'aria-label': 'Elevator status',
            'aria-valuetext': ELEVATOR_FLOORS[floor.value],
          }),
        ])
    },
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
          ] as const
        ).map(({ value, min, max, label }) =>
          row(label, label, { variant: 'determinate', value, min, max })
        )
      ),
  }),
}

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { m } from '../testing/stories/storiesArgs'
import {
  backgroundTokens,
  switchColorTokens,
  switchEdgeTokens,
  switchSizeTokens,
  switchVariantTokens,
} from '../testing/stories/storiesOptions'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Switch } from './Switch'
import { Paper } from '../Paper'

const SunIcon = () =>
  h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: '0.6em',
      height: '0.6em',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.5',
      'stroke-linecap': 'round',
      'aria-hidden': 'true',
    },
    [
      h('circle', { cx: '12', cy: '12', r: '4' }),
      h('path', {
        d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41',
      }),
    ]
  )

const MoonIcon = () =>
  h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: '0.6em',
      height: '0.6em',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    [h('path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' })]
  )

const meta: Meta = {
  title: 'Theme/Switch',
  component: storyComponent(Switch),
  tags: ['autodocs'],
  render: renderChildren(Switch),
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'checked',
        'disabled',
        'color',
        'bg',
        'size',
        'variant',
        'marked',
        'edge',
        'children',
        'm',
      ],
    },
  },
  argTypes: {
    checked: {
      control: 'boolean',
      description: 'Controlled checked state.',
      table: { category: 'Visual' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the switch.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    color: {
      control: { type: 'select' },
      options: switchColorTokens,
      description:
        'Track and thumb color when checked. Resolves to `theme.palette[color].dark` for the track and `theme.palette[color].main` for the thumb.',
      table: { category: 'Visual', defaultValue: { summary: 'default' } },
    },
    bg: {
      control: { type: 'select' },
      options: backgroundTokens,
      description:
        'Track background color in the unchecked state. Uses `theme.background` tokens. Defaults to `theme.background.primary` when not set.',
      table: { category: 'Visual' },
    },
    size: {
      control: { type: 'inline-radio' },
      options: switchSizeTokens,
      description: 'Track and thumb size. Applies to both `"outside"` and `"inside"` variants.',
      table: { category: 'Visual', defaultValue: { summary: 'md' } },
    },
    variant: {
      control: { type: 'inline-radio' },
      options: switchVariantTokens,
      description:
        '`"outside"` - thumb overflows the track vertically. `"inside"` - thumb is contained within the track. The `size` prop works for both.',
      table: { category: 'Visual', defaultValue: { summary: 'outside' } },
    },
    marked: {
      control: 'boolean',
      description:
        'Shows ✓/✕ indicators. For `"outside"`, SVG icons appear inside the thumb. For `"inside"`, marks appear as CSS pseudo-elements in the track.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    edge: {
      control: { type: 'inline-radio' },
      options: switchEdgeTokens,
      description:
        'Applies a negative margin to counteract root padding on the given side. Useful when the switch sits at the edge of a layout.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    children: {
      control: 'text',
      description: 'Label text rendered next to the switch - the default slot.',
      table: { category: 'Content' },
    },
    m,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: { color: 'default', size: 'md', variant: 'outside', 'aria-label': 'Toggle' },
}

export const Colors: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2 }, () =>
        switchColorTokens.map((color) =>
          h(Flex, { key: color, flexDirection: 'row', alignItems: 'center', gap: 3 }, () => [
            h(
              Typography,
              { variant: 'caption', color: 'secondary', width: '6rem', flexShrink: 0, m: 0 },
              () => color
            ),
            h(Switch, { color, 'aria-label': `${color} off` }),
            h(Switch, { color, checked: true, 'aria-label': `${color} on` }),
          ])
        )
      ),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['outside', 'inside'] as const).map((variant) =>
          h(Flex, { key: variant, flexDirection: 'row', gap: 4, alignItems: 'center' }, () => [
            h(
              Typography,
              { variant: 'caption', color: 'secondary', width: '5rem', flexShrink: 0, m: 0 },
              () => variant
            ),
            ...(['sm', 'md', 'lg'] as const).map((size) =>
              h(Flex, { key: size, flexDirection: 'column', alignItems: 'center', gap: 1 }, () => [
                h(Switch, {
                  variant,
                  size,
                  color: 'primary',
                  checked: true,
                  'aria-label': `${variant} ${size}`,
                }),
                h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => size),
              ])
            ),
          ])
        )
      ),
  }),
}

export const Disabled: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2 }, () =>
        (
          [
            { label: 'Disabled off', props: { disabled: true } },
            { label: 'Disabled on', props: { disabled: true, checked: true } },
          ] as const
        ).map(({ label, props }) =>
          h(Flex, { key: label, flexDirection: 'row', alignItems: 'center', gap: 2 }, () => [
            h(
              Typography,
              { variant: 'caption', color: 'secondary', width: '8rem', flexShrink: 0, m: 0 },
              () => label
            ),
            h(Switch, { color: 'primary', ...props, 'aria-label': label }),
          ])
        )
      ),
  }),
}

// Owns the checked state in a ref and binds it with v-model.
export const Controlled: Story = {
  render: () => ({
    setup() {
      const checked = ref(false)
      return () =>
        h(Flex, { flexDirection: 'column', gap: 2 }, () => [
          h(
            Switch,
            {
              color: 'primary',
              modelValue: checked.value,
              'onUpdate:modelValue': (next: boolean) => {
                checked.value = next
              },
            },
            () => `${checked.value ? 'On' : 'Off'} - click to toggle`
          ),
          h(
            Typography,
            { variant: 'caption', color: 'secondary', m: 0 },
            () => `State: ${String(checked.value)}`
          ),
        ])
    },
  }),
}

export const WithLabel: Story = {
  args: { children: 'Enable dark mode', color: 'primary' },
}

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['outside', 'inside'] as const).map((variant) =>
          h(Flex, { key: variant, flexDirection: 'row', alignItems: 'center', gap: 3 }, () => [
            h(
              Typography,
              { variant: 'caption', color: 'secondary', width: '5rem', flexShrink: 0, m: 0 },
              () => variant
            ),
            h(Switch, { variant, color: 'primary', 'aria-label': `${variant} off` }),
            h(Switch, {
              variant,
              color: 'primary',
              checked: true,
              'aria-label': `${variant} on`,
            }),
          ])
        )
      ),
  }),
}

export const Marked: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['outside', 'inside'] as const).map((variant) =>
          h(Flex, { key: variant, flexDirection: 'row', alignItems: 'center', gap: 3 }, () => [
            h(
              Typography,
              { variant: 'caption', color: 'secondary', width: '5rem', flexShrink: 0, m: 0 },
              () => variant
            ),
            h(Switch, {
              variant,
              marked: true,
              color: 'primary',
              'aria-label': `${variant} marked off`,
            }),
            h(Switch, {
              variant,
              marked: true,
              color: 'primary',
              checked: true,
              'aria-label': `${variant} marked on`,
            }),
          ])
        )
      ),
  }),
}

// The checked state is owned in a ref and bound with v-model to every switch.
export const WithIcons: Story = {
  render: (args) => ({
    setup() {
      const checked = ref(false)
      const model = () => ({
        modelValue: checked.value,
        'onUpdate:modelValue': (next: boolean) => {
          checked.value = next
        },
      })
      const icons = { icon: () => MoonIcon(), checkedIcon: () => SunIcon() }
      return () =>
        h(Paper, { p: 2 }, () =>
          h(Flex, { flexDirection: 'column', gap: 3 }, () =>
            (['sm', 'md', 'lg'] as const).map((size) =>
              h(Flex, { key: size, flexDirection: 'row', alignItems: 'center', gap: 3 }, () => [
                h(
                  Typography,
                  { variant: 'caption', color: 'secondary', width: '3rem', flexShrink: 0, m: 0 },
                  () => size
                ),
                h(
                  Switch,
                  {
                    size,
                    variant: 'outside',
                    color: 'primary',
                    ...args,
                    ...model(),
                    'aria-label': `outside ${size} theme toggle`,
                  },
                  icons
                ),
                h(
                  Switch,
                  {
                    variant: 'inside',
                    size,
                    color: 'primary',
                    ...args,
                    ...model(),
                    'aria-label': `inside ${size} theme toggle`,
                  },
                  icons
                ),
              ])
            )
          )
        )
    },
  }),
}

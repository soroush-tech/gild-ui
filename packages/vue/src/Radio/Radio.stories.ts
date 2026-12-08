import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { styled } from '..'
import { m } from '../testing/stories/storiesArgs'
import { radioColorTokens, radioSizeTokens } from '../testing/stories/storiesOptions'
import { colorSwatchRows } from '../testing/stories/storiesToggle'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Radio } from './Radio'
import type { RadioProps } from './Radio.types'

type RadioModel = RadioProps['modelValue']

const Glyph = styled('span')({ fontSize: '1.2em' })

const meta: Meta = {
  title: 'Theme/Radio',
  component: storyComponent(Radio),
  tags: ['autodocs'],
  render: renderChildren(Radio),
  parameters: {
    layout: 'padded',
    controls: {
      include: ['checked', 'disabled', 'color', 'size', 'children', 'm'],
    },
  },
  argTypes: {
    checked: {
      control: 'boolean',
      description: 'Controlled checked state. It wins over `v-model`.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the radio.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    color: {
      control: { type: 'select' },
      options: radioColorTokens,
      description:
        'Stroke/fill color. `"default"` resolves to `theme.text.secondary`; others to `theme.palette[color].main`.',
      table: { category: 'Visual', defaultValue: { summary: 'default' } },
    },
    size: {
      control: { type: 'inline-radio' },
      options: radioSizeTokens,
      description: 'Icon size.',
      table: { category: 'Visual', defaultValue: { summary: 'md' } },
    },
    children: {
      control: 'text',
      description: 'Label text rendered next to the radio - the default slot.',
      table: { category: 'Content' },
    },
    m,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: { color: 'default', size: 'md' },
}

export const Checked: Story = {
  args: { checked: true, color: 'primary' },
}

export const WithLabel: Story = {
  args: { children: 'Option A', color: 'primary' },
}

export const States: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2 }, () =>
        (
          [
            { label: 'Unchecked', props: {} },
            { label: 'Checked', props: { checked: true } },
            { label: 'Disabled unchecked', props: { disabled: true } },
            { label: 'Disabled checked', props: { disabled: true, checked: true } },
          ] as const
        ).map(({ label, props }) =>
          h(Flex, { key: label, flexDirection: 'row', alignItems: 'center', gap: 2 }, () => [
            h(
              Typography,
              { variant: 'caption', color: 'secondary', width: '10rem', flexShrink: 0, m: 0 },
              () => label
            ),
            h(Radio, { color: 'primary', ...props }),
          ])
        )
      ),
  }),
}

export const Colors: Story = {
  render: () => ({
    render: () =>
      colorSwatchRows((color) => [h(Radio, { color }), h(Radio, { color, checked: true })]),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'center' }, () =>
        (['sm', 'md', 'lg'] as const).map((size) =>
          h(Flex, { key: size, flexDirection: 'column', alignItems: 'center', gap: 1 }, () => [
            h(Radio, { size, color: 'primary', checked: true }),
            h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => size),
          ])
        )
      ),
  }),
}

const glyphIcons = {
  icon: () => h(Glyph, null, () => '○'),
  checkedIcon: () => h(Glyph, null, () => '●'),
}

export const CustomIcons: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2 }, () => [
        h(
          Radio,
          { color: 'primary' },
          { ...glyphIcons, default: () => 'Custom icons (unchecked)' }
        ),
        h(
          Radio,
          { color: 'primary', checked: true },
          { ...glyphIcons, default: () => 'Custom icons (checked)' }
        ),
      ]),
  }),
}

// Owns the selected value in a ref; each radio of the group is bound to it with v-model.
export const Group: Story = {
  render: () => ({
    setup() {
      const selected = ref<RadioModel>('b')
      return () =>
        h(Flex, { flexDirection: 'column', gap: 1 }, () => [
          ...(['a', 'b', 'c'] as const).map((v) =>
            h(
              Radio,
              {
                key: v,
                color: 'primary',
                name: 'demo',
                value: v,
                modelValue: selected.value,
                'onUpdate:modelValue': (next: RadioModel) => {
                  selected.value = next
                },
              },
              () => `Option ${v.toUpperCase()}`
            )
          ),
          h(
            Typography,
            { variant: 'caption', color: 'secondary', mt: 1, mb: 0 },
            () => `Selected: ${String(selected.value)}`
          ),
        ])
    },
  }),
}

// Owns the state in a ref and binds it with v-model: the radio is checked once its value is chosen.
export const Controlled: Story = {
  render: () => ({
    setup() {
      const selected = ref<RadioModel>()
      return () => {
        const checked = selected.value === 'on'
        return h(Flex, { flexDirection: 'column', gap: 2 }, () => [
          h(
            Radio,
            {
              color: 'primary',
              value: 'on',
              modelValue: selected.value,
              'onUpdate:modelValue': (next: RadioModel) => {
                selected.value = next
              },
            },
            () => `${checked ? 'Selected' : 'Unselected'} - click to toggle`
          ),
          h(
            Typography,
            { variant: 'caption', color: 'secondary', m: 0 },
            () => `State: ${String(checked)}`
          ),
        ])
      }
    },
  }),
}

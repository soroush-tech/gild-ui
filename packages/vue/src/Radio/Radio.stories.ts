import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref, type Ref } from 'vue'
import { styled } from '..'
import { m } from '../testing/stories/storiesArgs'
import { radioArgTypes, radioControls } from '@gild-ui/shared/stories/Radio'
import { colorSwatchRows } from '../testing/stories/storiesToggle'
import { captionRow, sizeColumn } from '../testing/stories/formStories'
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
    controls: { include: radioControls },
  },
  argTypes: {
    checked: {
      control: 'boolean',
      description: 'Controlled checked state. It wins over `v-model`.',
      table: { category: 'State' },
    },
    ...radioArgTypes,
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
  args: { color: 'default', size: 'md', 'aria-label': 'Radio' },
}

export const Checked: Story = {
  args: { checked: true, color: 'primary', 'aria-label': 'Radio' },
}

export const WithLabel: Story = {
  args: { children: 'Option A', color: 'primary' },
}

// The states of a radio, each in a captioned row.
const STATES = [
  { label: 'Unchecked', props: {} },
  { label: 'Checked', props: { checked: true } },
  { label: 'Disabled unchecked', props: { disabled: true } },
  { label: 'Disabled checked', props: { disabled: true, checked: true } },
] as const

// A captioned row holding a radio in one state.
const stateRow = ({ label, props }: (typeof STATES)[number]) =>
  captionRow(label, '10rem', 2, () => [h(Radio, { color: 'primary', ...props }, () => label)])

export const States: Story = {
  render: () => ({
    render: () => h(Flex, { flexDirection: 'column', gap: 2 }, () => STATES.map(stateRow)),
  }),
}

export const Colors: Story = {
  render: () => ({
    render: () =>
      colorSwatchRows((color) => [
        h(Radio, { color, 'aria-label': `${color} unchecked` }),
        h(Radio, { color, checked: true, 'aria-label': `${color} checked` }),
      ]),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'center' }, () =>
        (['sm', 'md', 'lg'] as const).map((size) =>
          sizeColumn(size, () =>
            h(Radio, { size, color: 'primary', checked: true, 'aria-label': size })
          )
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

// One radio of the group, bound with v-model to the selected value.
const groupOption = (v: string, selected: Ref<RadioModel>) =>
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

// Owns the selected value in a ref; each radio of the group is bound to it with v-model.
export const Group: Story = {
  render: () => ({
    setup() {
      const selected = ref<RadioModel>('b')
      return () =>
        h(Flex, { flexDirection: 'column', gap: 1 }, () => [
          ...(['a', 'b', 'c'] as const).map((v) => groupOption(v, selected)),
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

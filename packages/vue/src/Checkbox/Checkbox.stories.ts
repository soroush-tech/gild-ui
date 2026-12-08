import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { StyleSheet } from '..'
import { m } from '../testing/stories/storiesArgs'
import { checkboxColorTokens, checkboxSizeTokens } from '../testing/stories/storiesOptions'
import { colorSwatchRows } from '../testing/stories/storiesToggle'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Checkbox } from './Checkbox'

const meta: Meta = {
  title: 'Theme/Checkbox',
  component: storyComponent(Checkbox),
  tags: ['autodocs'],
  render: renderChildren(Checkbox),
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'checked',
        'disabled',
        'indeterminate',
        'color',
        'size',
        'fullWidth',
        'children',
        'm',
      ],
    },
  },
  argTypes: {
    checked: {
      control: 'boolean',
      description: 'Controlled checked state.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the checkbox.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    indeterminate: {
      control: 'boolean',
      description: 'Shows the indeterminate (dash) state. Takes priority over `checked`.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    color: {
      control: { type: 'select' },
      options: checkboxColorTokens,
      description:
        'Stroke/fill color. `"default"` resolves to `theme.text.secondary`; others to `theme.palette[color].main`.',
      table: { category: 'Visual', defaultValue: { summary: 'default' } },
    },
    size: {
      control: { type: 'inline-radio' },
      options: checkboxSizeTokens,
      description: 'Icon size.',
      table: { category: 'Visual', defaultValue: { summary: 'md' } },
    },
    fullWidth: {
      control: 'boolean',
      description: 'Stretches the root to `width: 100%`.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    children: {
      control: 'text',
      description: 'Label text rendered next to the checkbox - the default slot.',
      table: { category: 'Content' },
    },
    m,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: { color: 'default', size: 'md', 'aria-label': 'Checkbox' },
}

export const Checked: Story = {
  args: { checked: true, color: 'primary', 'aria-label': 'Checkbox' },
}

export const Indeterminate: Story = {
  args: { indeterminate: true, color: 'primary', 'aria-label': 'Checkbox' },
}

export const WithLabel: Story = {
  args: { children: 'Accept terms and conditions', color: 'primary' },
}

export const States: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2 }, () =>
        (
          [
            { label: 'Unchecked', props: {} },
            { label: 'Checked', props: { checked: true } },
            { label: 'Indeterminate', props: { indeterminate: true } },
            { label: 'Disabled unchecked', props: { disabled: true } },
            { label: 'Disabled checked', props: { disabled: true, checked: true } },
            { label: 'Disabled indeterminate', props: { disabled: true, indeterminate: true } },
          ] as const
        ).map(({ label, props }) =>
          h(Flex, { key: label, flexDirection: 'row', alignItems: 'center', gap: 2 }, () => [
            h(
              Typography,
              { variant: 'caption', color: 'secondary', width: '10rem', flexShrink: 0, m: 0 },
              () => label
            ),
            h(Checkbox, { color: 'primary', ...props }, () => label),
          ])
        )
      ),
  }),
}

export const Colors: Story = {
  render: () => ({
    render: () =>
      colorSwatchRows((color) => [
        h(Checkbox, { color, 'aria-label': `${color} unchecked` }),
        h(Checkbox, { color, checked: true, 'aria-label': `${color} checked` }),
        h(Checkbox, { color, indeterminate: true, 'aria-label': `${color} indeterminate` }),
      ]),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 4, alignItems: 'center' }, () =>
        (['sm', 'md', 'lg'] as const).map((size) =>
          h(Flex, { key: size, flexDirection: 'column', alignItems: 'center', gap: 1 }, () => [
            h(Checkbox, { size, color: 'primary', checked: true, 'aria-label': size }),
            h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => size),
          ])
        )
      ),
  }),
}

const styles = StyleSheet.create({
  icon: { fontSize: '1.2em' },
})

const starIcons = {
  icon: () => h('span', { class: styles.icon.className }, '☆'),
  checkedIcon: () => h('span', { class: styles.icon.className }, '★'),
}

export const CustomIcons: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2 }, () => [
        h(
          Checkbox,
          { color: 'primary' },
          { ...starIcons, default: () => 'Custom star icons (unchecked)' }
        ),
        h(
          Checkbox,
          { color: 'primary', checked: true },
          { ...starIcons, default: () => 'Custom star icons (checked)' }
        ),
      ]),
  }),
}

const FRUITS = ['Apple', 'Banana', 'Cherry', 'Mango', 'Strawberry']

// Owns the per-item checked map in a ref, each checkbox bound with v-model.
export const SelectAll: Story = {
  render: () => ({
    setup() {
      const checked = ref<Record<string, boolean>>(
        Object.fromEntries(FRUITS.map((f, i) => [f, i < 2]))
      )
      return () => {
        const checkedCount = Object.values(checked.value).filter(Boolean).length
        const allChecked = checkedCount === FRUITS.length
        const someChecked = checkedCount > 0 && !allChecked

        const toggleAll = () => {
          const next = !allChecked
          checked.value = Object.fromEntries(FRUITS.map((f) => [f, next]))
        }

        return h(Flex, { flexDirection: 'column', gap: 1 }, () => [
          h(
            Checkbox,
            {
              color: 'primary',
              modelValue: allChecked,
              indeterminate: someChecked,
              'onUpdate:modelValue': toggleAll,
            },
            () => h(Typography, { variant: 'body2', m: 0 }, () => 'Select all')
          ),
          h(Flex, { flexDirection: 'column', gap: 1, ml: 4 }, () =>
            FRUITS.map((fruit) =>
              h(
                Checkbox,
                {
                  key: fruit,
                  color: 'primary',
                  modelValue: checked.value[fruit],
                  'onUpdate:modelValue': (next: boolean) => {
                    checked.value = { ...checked.value, [fruit]: next }
                  },
                },
                () => h(Typography, { variant: 'body2', m: 0 }, () => fruit)
              )
            )
          ),
          h(
            Typography,
            { variant: 'caption', color: 'secondary', mt: 1, mb: 0 },
            () => `${checkedCount} of ${FRUITS.length} selected`
          ),
        ])
      }
    },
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
            Checkbox,
            {
              color: 'primary',
              modelValue: checked.value,
              'onUpdate:modelValue': (next: boolean) => {
                checked.value = next
              },
            },
            () => `${checked.value ? 'Checked' : 'Unchecked'} - click to toggle`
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

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { selectCatalog } from '@gild-ui/core/catalog/entries'
import { selectArgTypes, selectControls } from '@gild-ui/shared/stories/Select'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { MenuItem } from '../MenuItem'
import { Select } from './Select'
import type { SelectProps, SelectValue } from './Select.types'

const platformItems = () => [
  h(MenuItem, { key: 'web', value: 'web' }, () => 'Web'),
  h(MenuItem, { key: 'android', value: 'android' }, () => 'Android'),
  h(MenuItem, { key: 'ios', value: 'ios' }, () => 'iOS'),
  h(MenuItem, { key: 'desktop', value: 'desktop', disabled: true }, () => 'Desktop (soon)'),
]

const meta: Meta = {
  title: 'Theme/Select',
  component: storyComponent(Select),
  tags: ['autodocs'],
  render: renderChildren(Select),
  parameters: {
    layout: 'padded',
    controls: { include: selectControls },
  },
  // Named as a field is: a select of its own has no label of the catalog's.
  args: { ...exampleArgs(selectCatalog.example), 'aria-label': 'Platform' },
  argTypes: selectArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const Native: Story = {
  args: { native: true },
}

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['outlined', 'default', 'underline', 'text'] as const).map((variant) =>
          h(
            Select,
            { key: variant, variant, placeholder: variant, 'aria-label': variant },
            platformItems
          )
        )
      ),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { gap: 3, alignItems: 'center' }, () =>
        (['sm', 'md', 'lg'] as const).map((size) =>
          h(
            Select,
            { key: size, size, variant: 'outlined', placeholder: size, 'aria-label': size },
            platformItems
          )
        )
      ),
  }),
}

export const ErrorState: Story = {
  args: { error: true },
}

export const WithDividers: Story = {
  args: {
    placeholder: 'Pick a platform',
    // As data, which the args can hold: the meta's render draws them as the default slot.
    children: [
      {
        component: 'MenuItem',
        props: { key: 'web', value: 'web', divider: true },
        children: ['Web'],
      },
      {
        component: 'MenuItem',
        props: { key: 'android', value: 'android', divider: true },
        children: ['Android'],
      },
      { component: 'MenuItem', props: { key: 'ios', value: 'ios' }, children: ['iOS'] },
    ],
  },
}

// A select held by the story, through `v-model`.
const controlledSelect = (props: Partial<SelectProps> = {}) => ({
  setup() {
    const value = ref<SelectValue>('web')
    return () =>
      h(Flex, { flexDirection: 'column', gap: 2, maxWidth: 240 }, () => [
        h(Typography, { variant: 'caption', color: 'secondary' }, () => [
          `Selected: ${String(value.value)}`,
        ]),
        h(
          Select,
          {
            variant: 'outlined',
            modelValue: value.value,
            'onUpdate:modelValue': (next: SelectValue) => {
              value.value = next
            },
            'aria-label': 'Platform',
            ...props,
          },
          platformItems
        ),
      ])
  },
})

export const Controlled: Story = {
  render: () => controlledSelect(),
}

export const Multiple: Story = {
  render: () => ({
    setup() {
      const value = ref<SelectValue>(['web', 'ios'])
      return () =>
        h(Flex, { flexDirection: 'column', gap: 2 }, () => [
          h(Typography, { variant: 'caption', color: 'secondary' }, () => [
            `Selected: ${Array.isArray(value.value) ? value.value.join(', ') || 'none' : value.value}`,
          ]),
          h(
            Select,
            {
              multiple: true,
              variant: 'outlined',
              placeholder: 'Pick platforms',
              'aria-label': 'Platforms',
              modelValue: value.value,
              'onUpdate:modelValue': (next: SelectValue) => {
                value.value = next
              },
            },
            platformItems
          ),
        ])
    },
  }),
}

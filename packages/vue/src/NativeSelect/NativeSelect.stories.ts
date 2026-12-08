import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { nativeSelectCatalog } from '@gild-ui/core/catalog/entries'
import { borderRadius, m, p, width, minWidth, maxWidth } from '../testing/stories/storiesArgs'
import {
  backgroundTokens,
  textInputColorTokens,
  textInputVariantTokens,
  textInputSizeTokens,
  textColorTokens,
} from '../testing/stories/storiesOptions'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { NativeSelect } from './NativeSelect'
import type { NativeSelectProps } from './NativeSelect.types'

const platformOptions = [
  { label: 'Web', value: 'web' },
  { label: 'Android', value: 'android' },
  { label: 'iOS', value: 'ios' },
]

const rowsOptions = [
  { label: '10', value: 10 },
  { label: '25', value: 25 },
  { label: '50', value: 50 },
  { label: '100', value: 100 },
]

const meta: Meta = {
  title: 'Theme/NativeSelect',
  component: storyComponent(NativeSelect),
  tags: ['autodocs'],
  render: renderChildren(NativeSelect),
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'variant',
        'color',
        'textColor',
        'bg',
        'size',
        'borderRadius',
        'options',
        'disabled',
        'error',
        'required',
        'fullWidth',
        'placeholder',
        'iconName',
        'p',
        'm',
        'width',
        'minWidth',
        'maxWidth',
      ],
    },
  },
  args: exampleArgs(nativeSelectCatalog.example),
  argTypes: {
    borderRadius,
    options: {
      control: 'object',
      description: 'The options to populate the select with - `{ label, value }` each.',
      table: { category: 'Content' },
    },
    variant: {
      control: { type: 'select' },
      options: textInputVariantTokens,
      description:
        '`outlined`/`default` - full border box · `underline` - bottom border only · `text` - no border.',
      table: { category: 'Visual', defaultValue: { summary: 'default' } },
    },
    color: {
      control: { type: 'select' },
      options: textInputColorTokens,
      description: 'Focus/active border color - resolves to `theme.palette[color]`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    textColor: {
      control: { type: 'select' },
      options: textColorTokens,
      description: 'Text color of the selected value - resolves against `theme.text`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    bg: {
      control: { type: 'select' },
      options: backgroundTokens,
      description: 'Background color - resolves against `theme.background`.',
      table: { category: 'Visual', defaultValue: { summary: 'terminal' } },
    },
    size: {
      control: { type: 'select' },
      options: textInputSizeTokens,
      description: 'Controls padding and font size - resolves against `theme.sizes`.',
      table: { category: 'Layout', defaultValue: { summary: 'md' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the select.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    error: {
      control: 'boolean',
      description: 'Marks the field as invalid - applies error border color.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    required: {
      control: 'boolean',
      description: 'Marks the native select as required.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    fullWidth: {
      control: 'boolean',
      description: 'Stretches the root to fill its container.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    placeholder: {
      control: 'text',
      description: 'Empty-state label shown while nothing is selected.',
      table: { category: 'Content' },
    },
    iconName: {
      control: 'text',
      description: 'Dropdown affordance icon from the Icon registry.',
      table: { category: 'Visual', defaultValue: { summary: 'expand_more' } },
    },
    p,
    m,
    width,
    minWidth,
    maxWidth,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['outlined', 'default', 'underline', 'text'] as const).map((variant) =>
          h(NativeSelect, { key: variant, variant, options: platformOptions, placeholder: variant })
        )
      ),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { gap: 3, alignItems: 'center' }, () =>
        (['sm', 'md', 'lg'] as const).map((size) =>
          h(NativeSelect, {
            key: size,
            size,
            variant: 'outlined',
            options: platformOptions,
            placeholder: size,
          })
        )
      ),
  }),
}

export const ErrorState: Story = {
  args: { error: true },
}

// A native select held by the story, through `v-model`.
const controlledNativeSelect = (props: Partial<NativeSelectProps> = {}) => ({
  setup() {
    const rowsPerPage = ref<string | number>(25)
    return () =>
      h(Flex, { flexDirection: 'column', gap: 2 }, () => [
        h(Typography, { variant: 'caption', color: 'secondary' }, () => [
          `Rows per page: ${rowsPerPage.value}`,
        ]),
        h(NativeSelect, {
          variant: 'outlined',
          options: rowsOptions,
          modelValue: rowsPerPage.value,
          'onUpdate:modelValue': (next: string | number) => {
            rowsPerPage.value = next
          },
          ...props,
        }),
      ])
  },
})

export const Controlled: Story = {
  render: () => controlledNativeSelect(),
}

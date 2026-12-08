import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { selectCatalog } from '@gild-ui/core/catalog/entries'
import { m, p, width, minWidth, maxWidth } from '../testing/stories/storiesArgs'
import {
  backgroundTokens,
  borderRadiiTokens,
  selectColorTokens,
  selectVariantTokens,
  selectSizeTokens,
  textColorTokens,
} from '../testing/stories/storiesOptions'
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
    controls: {
      include: [
        'native',
        'multiple',
        'autoWidth',
        'defaultOpen',
        'variant',
        'color',
        'textColor',
        'bg',
        'size',
        'borderRadius',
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
  args: exampleArgs(selectCatalog.example),
  argTypes: {
    defaultOpen: {
      control: 'boolean',
      description: 'Open at first, uncontrolled - takes effect when the story is reloaded.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    native: {
      control: 'boolean',
      description: 'Render a native `<select>` (single-select) instead of the custom listbox.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    multiple: {
      control: 'boolean',
      description: 'Allow selecting several options. Ignored on the native path.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    autoWidth: {
      control: 'boolean',
      description:
        "Size the trigger to the current selection. When `false` (default) it reserves the widest option's width, avoiding layout shift on selection.",
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    variant: {
      control: { type: 'select' },
      options: selectVariantTokens,
      description:
        '`outlined`/`default` - full border box · `underline` - bottom border only · `text` - no border.',
      table: { category: 'Visual', defaultValue: { summary: 'default' } },
    },
    color: {
      control: { type: 'select' },
      options: selectColorTokens,
      description: 'Focus/active border color - resolves to `theme.palette[color]`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    textColor: {
      control: { type: 'select' },
      options: textColorTokens,
      description: 'Text color of the trigger value - resolves against `theme.text`.',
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
      options: selectSizeTokens,
      description: 'Controls padding and font size - resolves against `theme.sizes`.',
      table: { category: 'Layout', defaultValue: { summary: 'md' } },
    },
    borderRadius: {
      control: { type: 'select' },
      options: borderRadiiTokens,
      description:
        'Corner radius - applies only to `default`/`outlined` variants. Resolves against `theme.radii`.',
      table: { category: 'Layout' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the select.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    error: {
      control: 'boolean',
      description: 'Marks the field as invalid - applies the error border color.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    required: {
      control: 'boolean',
      description: 'Marks the field as required.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    fullWidth: {
      control: 'boolean',
      description: 'Stretches the trigger to fill its container.',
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

export const Native: Story = {
  args: { native: true },
}

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['outlined', 'default', 'underline', 'text'] as const).map((variant) =>
          h(Select, { key: variant, variant, placeholder: variant }, platformItems)
        )
      ),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { gap: 3, alignItems: 'center' }, () =>
        (['sm', 'md', 'lg'] as const).map((size) =>
          h(Select, { key: size, size, variant: 'outlined', placeholder: size }, platformItems)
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
    children: [
      h(MenuItem, { key: 'web', value: 'web', divider: true }, () => 'Web'),
      h(MenuItem, { key: 'android', value: 'android', divider: true }, () => 'Android'),
      h(MenuItem, { key: 'ios', value: 'ios' }, () => 'iOS'),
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

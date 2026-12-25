import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { nativeSelectCatalog } from '@gild-ui/core/catalog/entries'
import { nativeSelectArgTypes, nativeSelectControls } from '@gild-ui/shared/stories/NativeSelect'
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
    controls: { include: nativeSelectControls },
  },
  // Named as a field is: a select of its own has no label of the catalog's.
  args: { ...exampleArgs(nativeSelectCatalog.example), 'aria-label': 'Platform' },
  argTypes: nativeSelectArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['outlined', 'default', 'underline', 'text'] as const).map((variant) =>
          h(NativeSelect, {
            key: variant,
            variant,
            options: platformOptions,
            placeholder: variant,
            'aria-label': variant,
          })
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
            'aria-label': size,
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
          'aria-label': 'Rows per page',
          ...props,
        }),
      ])
  },
})

export const Controlled: Story = {
  render: () => controlledNativeSelect(),
}

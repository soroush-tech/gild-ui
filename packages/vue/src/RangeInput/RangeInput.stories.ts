import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { rangeInputCatalog } from '@gild-ui/core/catalog/entries'
import { rangeInputArgTypes, rangeInputControls } from '@gild-ui/shared/stories/RangeInput'
import type { ThemeComponents } from '..'
import { Flex } from '../Flex'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { NumberInput } from '../NumberInput'
import { Typography } from '../Typography'
import { View } from '../View'
import { ThemeProvider } from '../ThemeProvider'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { RangeInput } from './RangeInput'
import type { RangeInputProps } from './RangeInput.types'

const meta: Meta = {
  title: 'Theme/RangeInput',
  component: storyComponent(RangeInput),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: rangeInputControls },
  },
  args: exampleArgs(rangeInputCatalog.example),
  decorators: [
    (story) => {
      const Story = story()
      return { render: () => h(View, { width: '24rem', maxWidth: '100%' }, () => h(Story)) }
    },
  ],
  argTypes: rangeInputArgTypes,
}

export default meta
type Story = StoryObj

// The slider keyed by its default value: changing the control starts it over.
const renderKeyed = (args: Record<string, unknown>) => ({
  render: () => h(RangeInput, { key: JSON.stringify(args.defaultValue), ...args }),
})

// The default value is only the start: changing the control starts the slider over.
export const Default: Story = {
  render: renderKeyed,
}

const priceLabel = (index: number) => (index === 0 ? 'Least price' : 'Greatest price')

export const Range: Story = {
  args: { defaultValue: [20, 70], 'aria-label': undefined, valueLabel: 'auto' },
  render: (args: Record<string, unknown>) => ({
    render: () =>
      h(RangeInput, {
        key: JSON.stringify(args.defaultValue),
        getAriaLabel: priceLabel,
        ...args,
      }),
  }),
}

export const ControlledValue: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    setup() {
      const value = ref<number | readonly number[]>(30)
      return () =>
        h(Flex, { gap: 1 }, () => [
          h(RangeInput, {
            ...args,
            modelValue: value.value,
            'onUpdate:modelValue': (next: number | readonly number[]) => {
              value.value = next
            },
          }),
          h(Typography, { variant: 'caption' }, () => `Value: ${String(value.value)}`),
        ])
    },
  }),
}

export const Marks: Story = {
  args: { defaultValue: 30, step: 10, marks: true, min: 10, max: 110 },
  render: renderKeyed,
}

const labelled = [
  { value: 0, label: '0°C' },
  { value: 20, label: '20°C' },
  { value: 37, label: '37°C' },
  { value: 100, label: '100°C' },
]

export const CustomMarks: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () => h(RangeInput, { ...args, defaultValue: 20, step: 10, marks: labelled }),
  }),
}

// With no step the value is one of the marks: the keys go from mark to mark.
export const RestrictedToMarks: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () => h(RangeInput, { ...args, defaultValue: 20, step: null, marks: labelled }),
  }),
}

export const ValueLabelAlwaysShown: Story = {
  args: { valueLabel: 'on', defaultValue: 40 },
  render: (args: Record<string, unknown>) => ({
    render: () =>
      h(View, { paddingTop: 4 }, () =>
        h(RangeInput, { key: JSON.stringify(args.defaultValue), ...args })
      ),
  }),
}

export const Vertical: Story = {
  args: { orientation: 'vertical', defaultValue: 40, marks: true, step: 20 },
  decorators: [
    (story) => {
      const Story = story()
      return { render: () => h(Story) }
    },
  ],
  render: renderKeyed,
}

export const WithoutTrack: Story = {
  args: { track: false, defaultValue: [20, 37, 50] },
  render: (args) => ({
    render: () => h(RangeInput, { ...args, getAriaLabel: (index: number) => `Thumb ${index + 1}` }),
  }),
}

export const InvertedTrack: Story = {
  args: { track: 'inverted', defaultValue: [30, 60], 'aria-label': undefined },
  render: (args) => ({
    render: () => h(RangeInput, { ...args, getAriaLabel: priceLabel }),
  }),
}

// Thumbs that stop at each other keep a distance of their own - here, never closer than 10.
export const MinimumDistanceBetweenThumbs: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    setup() {
      const value = ref<number[]>([20, 50])
      return () =>
        h(RangeInput, {
          ...args,
          modelValue: value.value,
          shouldSwapThumbs: false,
          getAriaLabel: priceLabel,
          onChange: (_event: Event, next: number | number[], activeThumb: number) => {
            const [least, greatest] = next as number[]
            if (greatest - least < 10) {
              value.value = activeThumb === 0 ? [greatest - 10, greatest] : [least, least + 10]
            } else {
              value.value = next as number[]
            }
          },
        })
    },
  }),
}

// The scaled value is shown and announced; the stored one is what moves: here, 2 to the power.
export const NonLinearScale: Story = {
  args: { valueLabel: 'auto', min: 0, max: 10, defaultValue: 4, step: 1 },
  render: (args: Record<string, unknown>) => ({
    render: () =>
      h(View, { paddingTop: 4 }, () =>
        h(RangeInput, {
          key: JSON.stringify(args.defaultValue),
          ...args,
          scale: (value: number) => 2 ** value,
          getAriaValueText: (value: number) => `${value} bytes`,
        })
      ),
  }),
}

// The number alone says little to a screen reader: `getAriaValueText` says what it means - here,
// "30 minutes" - for each thumb, as `aria-valuetext`. The visible label can say the same.
const minutes = (value: number) => (value === 1 ? '1 minute' : `${value} minutes`)

export const WithAriaValueText: Story = {
  args: {
    min: 0,
    max: 60,
    step: 5,
    shiftStep: 15,
    defaultValue: 30,
    valueLabel: 'auto',
    'aria-label': 'Timer',
  },
  render: (args: Record<string, unknown>) => ({
    render: () =>
      h(View, { paddingTop: 4 }, () =>
        h(RangeInput, {
          key: JSON.stringify(args.defaultValue),
          ...args,
          getAriaValueText: minutes,
          formatValueLabel: minutes,
        })
      ),
  }),
}

// With a range, `getAriaValueText` and `getAriaLabel` both get the thumb's index.
export const RangeWithAriaValueText: Story = {
  args: { min: 0, max: 24, defaultValue: [9, 17], valueLabel: 'auto', 'aria-label': undefined },
  render: (args) => ({
    render: () =>
      h(View, { paddingTop: 4 }, () =>
        h(RangeInput, {
          ...args,
          getAriaLabel: (index: number) => (index === 0 ? 'Opens at' : 'Closes at'),
          getAriaValueText: (value: number) => `${value}:00`,
          formatValueLabel: (value: number) => `${value}:00`,
        })
      ),
  }),
}

// A slider and a number field on one value: the field is typed, the slider is dragged.
export const WithAnInputField: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    setup() {
      const value = ref<number | null>(30)
      const slide = (next: number | readonly number[]) => {
        value.value = next as number
      }
      return () =>
        h(Flex, { gap: 2, alignItems: 'center' }, () => [
          h(View, { width: '14rem' }, () =>
            h(RangeInput, { ...args, modelValue: value.value ?? 0, 'onUpdate:modelValue': slide })
          ),
          h(NumberInput, {
            'aria-label': 'Volume value',
            variant: 'outlined',
            min: 0,
            max: 100,
            modelValue: value.value,
            'onUpdate:modelValue': (next: number | null) => {
              value.value = next
            },
            spinButtons: 'none',
            width: '5rem',
          }),
        ])
    },
  }),
}

export const Sizes: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () =>
        (['sm', 'md', 'lg'] as const).map((size) =>
          h(RangeInput, { key: size, ...args, size, 'aria-label': `Value, ${size}` })
        )
      ),
  }),
}

export const Colors: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () =>
        (['primary', 'secondary', 'success', 'error'] as const).map((color) =>
          h(RangeInput, { key: color, ...args, color, 'aria-label': `Value, ${color}` })
        )
      ),
  }),
}

export const States: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () => [
        h(RangeInput, { ...args, error: true, 'aria-label': 'Value, in error' }),
        h(RangeInput, { ...args, disabled: true, 'aria-label': 'Value, disabled' }),
      ]),
  }),
}

// A FormControl: its label targets the first thumb, its helper text describes it.
export const InFormControl: StoryObj<RangeInputProps> = {
  parameters: { controls: { include: ['size', 'color', 'error', 'disabled'] } },
  render: (args) => ({
    render: () =>
      h(
        FormControl,
        { error: args.error, disabled: args.disabled, size: args.size, color: args.color },
        () => [
          h(FormLabel, null, () => 'Volume'),
          h(RangeInput, { defaultValue: 30, valueLabel: 'auto' }),
          h(FormHelperText, null, () => (args.error ? 'Too loud.' : 'Loud or quiet.')),
        ]
      ),
  }),
}

// Right to left the slider starts at the right: the arrows and the pointer read from there.
export const RightToLeft: Story = {
  args: { defaultValue: 30, valueLabel: 'auto' },
  render: (args) => ({
    render: () => h(View, { dir: 'rtl', paddingTop: 4 }, () => h(RangeInput, args)),
  }),
}

const customized = {
  ...darkTheme,
  components: {
    RangeInput: {
      defaultProps: { color: 'success', size: 'lg', valueLabel: 'auto', step: 5 },
      styleOverrides: { rail: { opacity: 0.6 } },
    },
  } satisfies ThemeComponents,
}

// Through the theme: every slider's color, size, step and label, and any part's style.
export const Customized: Story = {
  parameters: { controls: { include: [] } },
  render: () => ({
    render: () =>
      h(ThemeProvider, { theme: customized }, () =>
        h(View, { paddingTop: 4 }, () => h(RangeInput, { 'aria-label': 'Value', defaultValue: 40 }))
      ),
  }),
}

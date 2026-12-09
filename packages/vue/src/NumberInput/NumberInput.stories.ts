import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { numberInputCatalog } from '@gild-ui/core/catalog/entries'
import type { ThemeComponents } from '..'
import { Flex } from '../Flex'
import { Icon } from '../Icon'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { Typography } from '../Typography'
import { View } from '../View'
import { ThemeProvider } from '../ThemeProvider'
import { numberInputVariantTokens } from '../testing/stories/storiesOptions'
import { numberInputArgTypes, numberInputControls } from '@gild-ui/shared/stories/NumberInput'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { NumberInput } from './NumberInput'
import type { NumberInputProps } from './NumberInput.types'

const meta: Meta = {
  title: 'Theme/NumberInput',
  component: storyComponent(NumberInput),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: numberInputControls },
  },
  args: exampleArgs(numberInputCatalog.example),
  argTypes: numberInputArgTypes,
}

export default meta
type Story = StoryObj

// The field keyed by its default value: changing the control starts it over.
const renderKeyed = (args: Record<string, unknown>) => ({
  render: () => h(NumberInput, { key: String(args.defaultValue), ...args }),
})

// The default value is only the start: changing the control starts the field over.
export const Default: Story = {
  render: renderKeyed,
}

// Content inside the frame: an icon before the number, a unit and a button after it.
export const WithContent: Story = {
  render: (args) => ({
    render: () =>
      h(
        NumberInput,
        { ...args, variant: 'outlined', defaultValue: 12 },
        {
          startContent: () => h(Icon, { name: 'add', size: 'sm', color: 'inherit' }),
          endContent: () => h('span', 'px'),
        }
      ),
  }),
}

export const SpinButtonsOnTheSides: Story = {
  args: { spinButtons: 'sides' },
  render: renderKeyed,
}

export const NoSpinButtons: Story = {
  args: { spinButtons: 'none' },
  render: renderKeyed,
}

export const ControlledValue: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    setup() {
      const value = ref<number | null>(5)
      return () =>
        h(Flex, { gap: 2, alignItems: 'center' }, () => [
          h(NumberInput, {
            ...args,
            modelValue: value.value,
            'onUpdate:modelValue': (next: number | null) => {
              value.value = next
            },
          }),
          h(Typography, { variant: 'caption' }, () => `Value: ${value.value ?? 'none'}`),
        ])
    },
  }),
}

// One line of the event log.
const logLine = (entry: { id: number; text: string }) =>
  h(Typography, { key: entry.id, variant: 'caption' }, () => entry.text)

// Typed, stepped and settled: `change` as it moves, `changeCommitted` when it is settled.
export const ChangeAndCommit: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    setup() {
      const log = ref<{ id: number; text: string }[]>([])
      const add = (event: string, value: number | null) => {
        log.value = [
          { id: (log.value[0]?.id ?? 0) + 1, text: `${event}: ${value ?? 'none'}` },
          ...log.value,
        ].slice(0, 4)
      }
      return () =>
        h(Flex, { gap: 1 }, () => [
          h(NumberInput, {
            ...args,
            onChange: (value: number | null) => add('change', value),
            onChangeCommitted: (value: number | null) => add('committed', value),
          }),
          ...log.value.map(logLine),
        ])
    },
  }),
}

export const Formats: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () => [
        h(NumberInput, {
          ...args,
          defaultValue: 1234.5,
          min: undefined,
          max: undefined,
          'aria-label': 'Plain',
        }),
        h(NumberInput, {
          ...args,
          defaultValue: 1234.5,
          min: undefined,
          max: undefined,
          locale: 'de-DE',
          format: { useGrouping: true },
          'aria-label': 'German',
        }),
        h(NumberInput, {
          ...args,
          defaultValue: 0.25,
          min: 0,
          max: 1,
          step: 0.05,
          format: { style: 'percent' },
          'aria-label': 'Percent',
        }),
        h(NumberInput, {
          ...args,
          defaultValue: 19.9,
          min: 0,
          max: undefined,
          locale: 'en-US',
          format: { style: 'currency', currency: 'USD' },
          'aria-label': 'Price',
        }),
        h(NumberInput, {
          ...args,
          defaultValue: 12.5,
          min: undefined,
          max: undefined,
          locale: 'ar-EG',
          'aria-label': 'Arabic digits',
        }),
      ]),
  }),
}

export const SnapToStep: Story = {
  args: { step: 5, min: 0, max: 100, shouldSnapOnStep: true, defaultValue: 7 },
  render: renderKeyed,
}

export const ScrubWithTheWheel: Story = {
  args: { shouldScrubOnWheel: true },
  render: renderKeyed,
}

export const Variants: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () =>
        numberInputVariantTokens.map((variant) =>
          h(NumberInput, {
            key: variant,
            ...args,
            variant,
            'aria-label': `Quantity, ${variant}`,
          })
        )
      ),
  }),
}

export const Sizes: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () =>
        (['sm', 'md', 'lg'] as const).map((size) =>
          h(NumberInput, { key: size, ...args, size, 'aria-label': `Quantity, ${size}` })
        )
      ),
  }),
}

export const States: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () => [
        h(NumberInput, { ...args, error: true, 'aria-label': 'Quantity, in error' }),
        h(NumberInput, { ...args, disabled: true, 'aria-label': 'Quantity, disabled' }),
        h(NumberInput, { ...args, readOnly: true, 'aria-label': 'Quantity, read-only' }),
      ]),
  }),
}

// A FormControl: its label targets the field, its helper text describes it, its state applies.
export const InFormControl: StoryObj<NumberInputProps> = {
  parameters: {
    controls: { include: ['size', 'color', 'error', 'disabled', 'required', 'fullWidth'] },
  },
  render: (args) => ({
    render: () =>
      h(
        FormControl,
        {
          error: args.error,
          disabled: args.disabled,
          required: args.required,
          size: args.size,
          color: args.color,
          fullWidth: args.fullWidth,
        },
        () => [
          h(FormLabel, null, () => 'Quantity'),
          h(NumberInput, {
            variant: 'outlined',
            min: 1,
            max: 99,
            defaultValue: 1,
            incrementLabel: 'Increase',
            decrementLabel: 'Decrease',
          }),
          h(FormHelperText, null, () =>
            args.error ? 'Choose between 1 and 99.' : 'Between 1 and 99.'
          ),
        ]
      ),
  }),
}

// Right to left the field reads and its buttons sit the other way round.
export const RightToLeft: Story = {
  args: { spinButtons: 'sides' },
  render: (args) => ({
    render: () => h(View, { dir: 'rtl' }, () => h(NumberInput, { ...args, locale: 'ar-EG' })),
  }),
}

const customized = {
  ...darkTheme,
  components: {
    NumberInput: {
      defaultProps: {
        variant: 'outlined',
        spinButtons: 'sides',
        step: 5,
        incrementLabel: 'Augmenter',
        decrementLabel: 'Diminuer',
      },
    },
  } satisfies ThemeComponents,
}

// Through the theme: every field's frame, buttons, steps and their language.
export const Customized: Story = {
  parameters: { controls: { include: [] } },
  render: () => ({
    render: () =>
      h(ThemeProvider, { theme: customized }, () =>
        h(NumberInput, { 'aria-label': 'Quantité', defaultValue: 10, min: 0, max: 100 })
      ),
  }),
}

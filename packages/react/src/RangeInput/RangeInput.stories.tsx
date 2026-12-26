import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Flex } from '@gild-ui/react-core/Flex'
import { FormControl } from '@gild-ui/react-core/FormControl'
import { FormHelperText } from '@gild-ui/react-core/FormHelperText'
import { FormLabel } from '../FormLabel'
import { NumberInput } from '../NumberInput'
import { Typography } from '@gild-ui/react-core/Typography'
import { View } from '@gild-ui/react-core/View'
import { ThemeProvider } from '../theme/ThemeProvider'
import { darkTheme } from '@gild-ui/core/theme'
import type { ThemeComponents } from '@gild-ui/react'
import { exampleArgs } from '../utils/test/renderExample'
import { rangeInputCatalog } from '@gild-ui/core/catalog/entries'
import { rangeInputArgTypes, rangeInputControls } from '@gild-ui/shared/stories/RangeInput'
import { RangeInput, type RangeInputProps } from './RangeInput'

const meta: Meta<typeof RangeInput> = {
  title: 'Theme/RangeInput',
  component: RangeInput,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: rangeInputControls },
  },
  args: exampleArgs(rangeInputCatalog.example),
  decorators: [
    (Story) => (
      <View width="24rem" maxWidth="100%">
        <Story />
      </View>
    ),
  ],
  argTypes: rangeInputArgTypes,
}

export default meta
type Story = StoryObj<typeof RangeInput>

// The default value is only the start: changing the control starts the slider over.
export const Default: Story = {
  render: (args) => <RangeInput key={JSON.stringify(args.defaultValue)} {...args} />,
}

const priceLabel = (index: number) => (index === 0 ? 'Least price' : 'Greatest price')

export const Range: Story = {
  args: { defaultValue: [20, 70], 'aria-label': undefined, valueLabel: 'auto' },
  render: (args) => (
    <RangeInput key={JSON.stringify(args.defaultValue)} getAriaLabel={priceLabel} {...args} />
  ),
}

function Controlled(args: Readonly<RangeInputProps>) {
  const [value, setValue] = useState<number | number[]>(30)
  return (
    <Flex gap={1}>
      <RangeInput {...args} value={value} onChange={(_event, next) => setValue(next)} />
      <Typography variant="caption">Value: {String(value)}</Typography>
    </Flex>
  )
}

export const ControlledValue: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => <Controlled {...args} />,
}

export const Marks: Story = {
  args: { defaultValue: 30, step: 10, marks: true, min: 10, max: 110 },
  render: (args) => <RangeInput key={JSON.stringify(args.defaultValue)} {...args} />,
}

const labelled = [
  { value: 0, label: '0°C' },
  { value: 20, label: '20°C' },
  { value: 37, label: '37°C' },
  { value: 100, label: '100°C' },
]

export const CustomMarks: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => <RangeInput {...args} defaultValue={20} step={10} marks={labelled} />,
}

// With no step the value is one of the marks: the keys go from mark to mark.
export const RestrictedToMarks: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => <RangeInput {...args} defaultValue={20} step={null} marks={labelled} />,
}

export const ValueLabelAlwaysShown: Story = {
  args: { valueLabel: 'on', defaultValue: 40 },
  render: (args) => (
    <View paddingTop={4}>
      <RangeInput key={JSON.stringify(args.defaultValue)} {...args} />
    </View>
  ),
}

export const Vertical: Story = {
  args: { orientation: 'vertical', defaultValue: 40, marks: true, step: 20 },
  decorators: [(Story) => <Story />],
  render: (args) => <RangeInput key={JSON.stringify(args.defaultValue)} {...args} />,
}

export const WithoutTrack: Story = {
  args: { track: false, defaultValue: [20, 37, 50] },
  render: (args) => <RangeInput {...args} getAriaLabel={(index) => `Thumb ${index + 1}`} />,
}

export const InvertedTrack: Story = {
  args: { track: 'inverted', defaultValue: [30, 60], 'aria-label': undefined },
  render: (args) => <RangeInput {...args} getAriaLabel={priceLabel} />,
}

// Thumbs that stop at each other keep a distance of their own - here, never closer than 10.
function MinimumDistance(args: Readonly<RangeInputProps>) {
  const [value, setValue] = useState<number[]>([20, 50])
  return (
    <RangeInput
      {...args}
      value={value}
      shouldSwapThumbs={false}
      getAriaLabel={priceLabel}
      onChange={(_event, next, activeThumb) => {
        const [least, greatest] = next as number[]
        if (greatest - least < 10) {
          setValue(activeThumb === 0 ? [greatest - 10, greatest] : [least, least + 10])
        } else {
          setValue(next as number[])
        }
      }}
    />
  )
}

export const MinimumDistanceBetweenThumbs: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => <MinimumDistance {...args} />,
}

// The scaled value is shown and announced; the stored one is what moves: here, 2 to the power.
export const NonLinearScale: Story = {
  args: { valueLabel: 'auto', min: 0, max: 10, defaultValue: 4, step: 1 },
  render: (args) => (
    <View paddingTop={4}>
      <RangeInput
        key={JSON.stringify(args.defaultValue)}
        {...args}
        scale={(value) => 2 ** value}
        getAriaValueText={(value) => `${value} bytes`}
      />
    </View>
  ),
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
  render: (args) => (
    <View paddingTop={4}>
      <RangeInput
        key={JSON.stringify(args.defaultValue)}
        {...args}
        getAriaValueText={minutes}
        formatValueLabel={minutes}
      />
    </View>
  ),
}

// With a range, `getAriaValueText` and `getAriaLabel` both get the thumb's index.
export const RangeWithAriaValueText: Story = {
  args: { min: 0, max: 24, defaultValue: [9, 17], valueLabel: 'auto', 'aria-label': undefined },
  render: (args) => (
    <View paddingTop={4}>
      <RangeInput
        {...args}
        getAriaLabel={(index) => (index === 0 ? 'Opens at' : 'Closes at')}
        getAriaValueText={(value) => `${value}:00`}
        formatValueLabel={(value) => `${value}:00`}
      />
    </View>
  ),
}

// A slider and a number field on one value: the field is typed, the slider is dragged.
function WithNumberInput(args: Readonly<RangeInputProps>) {
  const [value, setValue] = useState<number | null>(30)
  return (
    <Flex gap={2} alignItems="center">
      <View width="14rem">
        <RangeInput
          {...args}
          value={value ?? 0}
          onChange={(_event, next) => setValue(next as number)}
        />
      </View>
      <NumberInput
        aria-label="Volume value"
        variant="outlined"
        min={0}
        max={100}
        value={value}
        onChange={setValue}
        spinButtons="none"
        width="5rem"
      />
    </Flex>
  )
}

export const WithAnInputField: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => <WithNumberInput {...args} />,
}

export const Sizes: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex gap={2}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <RangeInput key={size} {...args} size={size} aria-label={`Value, ${size}`} />
      ))}
    </Flex>
  ),
}

export const Colors: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex gap={2}>
      {(['primary', 'secondary', 'success', 'error'] as const).map((color) => (
        <RangeInput key={color} {...args} color={color} aria-label={`Value, ${color}`} />
      ))}
    </Flex>
  ),
}

export const States: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex gap={2}>
      <RangeInput {...args} error aria-label="Value, in error" />
      <RangeInput {...args} disabled aria-label="Value, disabled" />
    </Flex>
  ),
}

// A FormControl: its label targets the first thumb, its helper text describes it.
export const InFormControl: Story = {
  parameters: { controls: { include: ['size', 'color', 'error', 'disabled'] } },
  render: ({ error, disabled, size, color }) => (
    <FormControl error={error} disabled={disabled} size={size} color={color}>
      <FormLabel>Volume</FormLabel>
      <RangeInput defaultValue={30} valueLabel="auto" />
      <FormHelperText>{error ? 'Too loud.' : 'Loud or quiet.'}</FormHelperText>
    </FormControl>
  ),
}

// Right to left the slider starts at the right: the arrows and the pointer read from there.
export const RightToLeft: Story = {
  args: { defaultValue: 30, valueLabel: 'auto' },
  render: (args) => (
    <View dir="rtl" paddingTop={4}>
      <RangeInput {...args} />
    </View>
  ),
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
  render: () => (
    <ThemeProvider theme={customized}>
      <View paddingTop={4}>
        <RangeInput aria-label="Value" defaultValue={40} />
      </View>
    </ThemeProvider>
  ),
}

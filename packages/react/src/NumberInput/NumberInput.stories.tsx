import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Flex } from '@gild-ui/react-core/Flex'
import { Icon } from '../Icon'
import { FormControl } from '@gild-ui/react-core/FormControl'
import { FormHelperText } from '@gild-ui/react-core/FormHelperText'
import { FormLabel } from '../FormLabel'
import { Typography } from '@gild-ui/react-core/Typography'
import { View } from '@gild-ui/react-core/View'
import { ThemeProvider } from '../theme/ThemeProvider'
import { darkTheme } from '@gild-ui/core/theme'
import type { ThemeComponents } from '@gild-ui/react'
import { numberInputVariantTokens } from '../utils/test/storiesOptions'
import { numberInputArgTypes, numberInputControls } from '@gild-ui/shared/stories/NumberInput'
import { exampleArgs } from '../utils/test/renderExample'
import { numberInputCatalog } from '@gild-ui/core/catalog/entries'
import { NumberInput, type NumberInputProps } from './NumberInput'

const meta: Meta<typeof NumberInput> = {
  title: 'Theme/NumberInput',
  component: NumberInput,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: numberInputControls },
  },
  args: exampleArgs(numberInputCatalog.example),
  argTypes: numberInputArgTypes,
}

export default meta
type Story = StoryObj<typeof NumberInput>

// The default value is only the start: changing the control starts the field over.
export const Default: Story = {
  render: (args) => <NumberInput key={String(args.defaultValue)} {...args} />,
}

// Content inside the frame: an icon before the number, a unit and a button after it.
export const WithContent: Story = {
  render: (args) => (
    <NumberInput
      {...args}
      variant="outlined"
      defaultValue={12}
      startContent={<Icon name="add" size="sm" color="inherit" />}
      endContent={<span>px</span>}
    />
  ),
}

export const SpinButtonsOnTheSides: Story = {
  args: { spinButtons: 'sides' },
  render: (args) => <NumberInput key={String(args.defaultValue)} {...args} />,
}

export const NoSpinButtons: Story = {
  args: { spinButtons: 'none' },
  render: (args) => <NumberInput key={String(args.defaultValue)} {...args} />,
}

function Controlled(args: Readonly<NumberInputProps>) {
  const [value, setValue] = useState<number | null>(5)
  return (
    <Flex gap={2} alignItems="center">
      <NumberInput {...args} value={value} onChange={setValue} />
      <Typography variant="caption">Value: {value ?? 'none'}</Typography>
    </Flex>
  )
}

export const ControlledValue: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => <Controlled {...args} />,
}

// Typed, stepped and settled: onChange as it moves, onChangeCommitted when it is settled.
function Events(args: Readonly<NumberInputProps>) {
  const [log, setLog] = useState<{ id: number; text: string }[]>([])
  const add = (event: string, value: number | null) =>
    setLog((previous) =>
      [{ id: (previous[0]?.id ?? 0) + 1, text: `${event}: ${value ?? 'none'}` }, ...previous].slice(
        0,
        4
      )
    )
  return (
    <Flex gap={1}>
      <NumberInput
        {...args}
        onChange={(value) => add('change', value)}
        onChangeCommitted={(value) => add('committed', value)}
      />
      {log.map((entry) => (
        <Typography key={entry.id} variant="caption">
          {entry.text}
        </Typography>
      ))}
    </Flex>
  )
}

export const ChangeAndCommit: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => <Events {...args} />,
}

export const Formats: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex gap={2}>
      <NumberInput
        {...args}
        defaultValue={1234.5}
        min={undefined}
        max={undefined}
        aria-label="Plain"
      />
      <NumberInput
        {...args}
        defaultValue={1234.5}
        min={undefined}
        max={undefined}
        locale="de-DE"
        format={{ useGrouping: true }}
        aria-label="German"
      />
      <NumberInput
        {...args}
        defaultValue={0.25}
        min={0}
        max={1}
        step={0.05}
        format={{ style: 'percent' }}
        aria-label="Percent"
      />
      <NumberInput
        {...args}
        defaultValue={19.9}
        min={0}
        max={undefined}
        locale="en-US"
        format={{ style: 'currency', currency: 'USD' }}
        aria-label="Price"
      />
      <NumberInput
        {...args}
        defaultValue={12.5}
        min={undefined}
        max={undefined}
        locale="ar-EG"
        aria-label="Arabic digits"
      />
    </Flex>
  ),
}

export const SnapToStep: Story = {
  args: { step: 5, min: 0, max: 100, shouldSnapOnStep: true, defaultValue: 7 },
  render: (args) => <NumberInput key={String(args.defaultValue)} {...args} />,
}

export const ScrubWithTheWheel: Story = {
  args: { shouldScrubOnWheel: true },
  render: (args) => <NumberInput key={String(args.defaultValue)} {...args} />,
}

export const Variants: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex gap={2}>
      {numberInputVariantTokens.map((variant) => (
        <NumberInput
          key={variant}
          {...args}
          variant={variant}
          aria-label={`Quantity, ${variant}`}
        />
      ))}
    </Flex>
  ),
}

export const Sizes: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex gap={2}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <NumberInput key={size} {...args} size={size} aria-label={`Quantity, ${size}`} />
      ))}
    </Flex>
  ),
}

export const States: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex gap={2}>
      <NumberInput {...args} error aria-label="Quantity, in error" />
      <NumberInput {...args} disabled aria-label="Quantity, disabled" />
      <NumberInput {...args} readOnly aria-label="Quantity, read-only" />
    </Flex>
  ),
}

// A FormControl: its label targets the field, its helper text describes it, its state applies.
export const InFormControl: Story = {
  parameters: {
    controls: { include: ['size', 'color', 'error', 'disabled', 'required', 'fullWidth'] },
  },
  render: ({ error, disabled, required, size, color, fullWidth }) => (
    <FormControl
      error={error}
      disabled={disabled}
      required={required}
      size={size}
      color={color}
      fullWidth={fullWidth}
    >
      <FormLabel>Quantity</FormLabel>
      <NumberInput
        variant="outlined"
        min={1}
        max={99}
        defaultValue={1}
        incrementLabel="Increase"
        decrementLabel="Decrease"
      />
      <FormHelperText>{error ? 'Choose between 1 and 99.' : 'Between 1 and 99.'}</FormHelperText>
    </FormControl>
  ),
}

// Right to left the field reads and its buttons sit the other way round.
export const RightToLeft: Story = {
  args: { spinButtons: 'sides' },
  render: (args) => (
    <View dir="rtl">
      <NumberInput {...args} locale="ar-EG" />
    </View>
  ),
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
  render: () => (
    <ThemeProvider theme={customized}>
      <NumberInput aria-label="Quantité" defaultValue={10} min={0} max={100} />
    </ThemeProvider>
  ),
}

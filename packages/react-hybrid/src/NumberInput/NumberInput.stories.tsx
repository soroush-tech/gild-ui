import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { numberInputArgTypes, numberInputControls } from '@gild-ui/shared/stories/NumberInput'
import { Flex } from '../Flex'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { Icon } from '../Icon'
import { Typography } from '../Typography'
import { NumberInput } from './NumberInput'
import type { NumberInputProps } from '.'

const meta: Meta<typeof NumberInput> = {
  title: 'Theme/NumberInput',
  component: NumberInput,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: numberInputControls },
  },
  args: {
    defaultValue: 4,
    min: 0,
    max: 10,
    'aria-label': 'Quantity',
    incrementLabel: 'Increase',
    decrementLabel: 'Decrease',
  },
  argTypes: numberInputArgTypes,
}

export default meta
type Story = StoryObj<typeof NumberInput>

// The default value is only the start: changing the control starts the field over.
export const Default: Story = {
  render: (args) => <NumberInput key={String(args.defaultValue)} {...args} />,
}

// Content inside the frame: an icon before the number, a unit after it.
export const WithContent: Story = {
  render: (args) => (
    <NumberInput
      {...args}
      variant="outlined"
      defaultValue={12}
      startContent={<Icon name="add" size="sm" />}
      endContent="px"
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
    <Flex flexDirection="row" gap={2} alignItems="center">
      <NumberInput {...args} value={value} onChange={setValue} />
      <Typography variant="caption">Value: {value ?? 'none'}</Typography>
    </Flex>
  )
}

export const ControlledValue: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => <Controlled {...args} />,
}

export const InAFormControl: Story = {
  parameters: { controls: { include: [] } },
  render: () => (
    <FormControl required>
      <FormLabel>Guests</FormLabel>
      <NumberInput
        defaultValue={2}
        min={1}
        max={12}
        incrementLabel="More guests"
        decrementLabel="Fewer guests"
      />
    </FormControl>
  ),
}

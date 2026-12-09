import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { rangeInputArgTypes, rangeInputControls } from '@gild-ui/shared/stories/RangeInput'
import { Flex } from '../Flex'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { Typography } from '../Typography'
import { View } from '../View'
import { RangeInput } from './RangeInput'
import type { RangeInputProps } from '.'

const meta: Meta<typeof RangeInput> = {
  title: 'Theme/RangeInput',
  component: RangeInput,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: rangeInputControls },
  },
  args: { defaultValue: 30, 'aria-label': 'Volume' },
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

const labelled = [
  { value: 0, label: '0 C' },
  { value: 20, label: '20 C' },
  { value: 37, label: '37 C' },
  { value: 100, label: '100 C' },
]

export const Marks: Story = {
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

export const InvertedTrack: Story = {
  args: { track: 'inverted', defaultValue: [30, 60], 'aria-label': undefined },
  render: (args) => <RangeInput {...args} getAriaLabel={priceLabel} />,
}

export const InAFormControl: Story = {
  parameters: { controls: { include: [] } },
  render: () => (
    <FormControl fullWidth>
      <FormLabel>Brightness</FormLabel>
      <RangeInput defaultValue={60} valueLabel="auto" />
    </FormControl>
  ),
}

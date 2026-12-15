import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { transferListArgTypes, transferListControls } from '@gild-ui/shared/stories/TransferList'
import { Direction } from '../Direction'
import { Flex } from '../Flex'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { Typography } from '../Typography'
import { View } from '../View'
import { TransferList } from './TransferList'
import type { TransferListProps, TransferListValue } from '.'

const meta: Meta<typeof TransferList> = {
  title: 'Theme/TransferList',
  component: TransferList,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: transferListControls },
  },
  args: {
    items: [
      { value: 'apple', label: 'Apple' },
      { value: 'banana', label: 'Banana' },
      { value: 'cherry', label: 'Cherry' },
      { value: 'date', label: 'Date' },
    ],
    leftLabel: 'Choices',
    rightLabel: 'Chosen',
    moveRightLabel: 'Move right',
    moveLeftLabel: 'Move left',
  },
  decorators: [
    (Story) => (
      <View width="36rem" maxWidth="100%">
        <Story />
      </View>
    ),
  ],
  argTypes: transferListArgTypes,
}

export default meta
type Story = StoryObj<typeof TransferList>

// The default value is only the start: changing the control starts the lists over.
export const Default: Story = {
  render: (args) => <TransferList key={JSON.stringify(args.defaultValue)} {...args} />,
}

export const MoveAll: Story = {
  args: { shouldShowMoveAll: true },
  render: (args) => (
    <TransferList
      key={JSON.stringify(args.defaultValue)}
      moveAllRightLabel="Move all right"
      moveAllLeftLabel="Move all left"
      {...args}
    />
  ),
}

export const SelectAll: Story = {
  args: { hasSelectAll: true },
  render: (args) => <TransferList key={JSON.stringify(args.defaultValue)} {...args} />,
}

function Controlled(args: Readonly<TransferListProps>) {
  const [value, setValue] = useState<TransferListValue[]>(['cherry'])
  return (
    <Flex flexDirection="column" gap={1}>
      <TransferList {...args} value={value} onChange={setValue} />
      <Typography variant="caption">On the right: {value.join(', ') || 'none'}</Typography>
    </Flex>
  )
}

export const ControlledValue: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => <Controlled {...args} />,
}

export const States: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex flexDirection="column" gap={3}>
      <TransferList {...args} error />
      <TransferList {...args} disabled />
    </Flex>
  ),
}

// A FormControl: its label names the group, its helper text describes it.
export const InFormControl: Story = {
  parameters: { controls: { include: ['size', 'color', 'error', 'disabled'] } },
  render: ({ error, disabled, size, color, ...args }) => (
    <FormControl error={error} disabled={disabled} size={size} color={color}>
      <FormLabel>Fruit</FormLabel>
      <TransferList {...args} />
      <FormHelperText>{error ? 'Choose at least one.' : 'Choose any.'}</FormHelperText>
    </FormControl>
  ),
}

// Right to left the lists swap sides and the chevrons turn around.
export const RightToLeft: Story = {
  render: (args) => (
    <Direction dir="rtl">
      <TransferList
        {...args}
        shouldShowMoveAll
        moveAllRightLabel="All right"
        moveAllLeftLabel="All left"
      />
    </Direction>
  ),
}

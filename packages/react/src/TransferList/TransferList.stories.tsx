import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Flex } from '@gild-ui/react-core/Flex'
import { FormControl } from '@gild-ui/react-core/FormControl'
import { FormHelperText } from '@gild-ui/react-core/FormHelperText'
import { FormLabel } from '../FormLabel'
import { Typography } from '@gild-ui/react-core/Typography'
import { View } from '@gild-ui/react-core/View'
import { ThemeProvider } from '../theme/ThemeProvider'
import { darkTheme } from '@gild-ui/core/theme'
import type { ThemeComponents } from '@gild-ui/react'
import { exampleArgs } from '../utils/test/renderExample'
import { transferListCatalog } from '@gild-ui/core/catalog/entries'
import { transferListArgTypes, transferListControls } from '@gild-ui/shared/stories/TransferList'
import { TransferList } from './TransferList'
import type {
  TransferListProps,
  TransferListValue,
} from '@gild-ui/react-core/TransferList/TransferList.types'

const meta: Meta<typeof TransferList> = {
  title: 'Theme/TransferList',
  component: TransferList,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: transferListControls },
  },
  args: exampleArgs(transferListCatalog.example),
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
    <Flex gap={1}>
      <TransferList {...args} value={value} onChange={setValue} />
      <Typography variant="caption">On the right: {value.join(', ') || 'none'}</Typography>
    </Flex>
  )
}

export const ControlledValue: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => <Controlled {...args} />,
}

// A disabled item stays where it is: it can't be checked, and move-all leaves it.
export const DisabledItem: Story = {
  args: { shouldShowMoveAll: true, hasSelectAll: true },
  parameters: { controls: { include: [] } },
  render: (args) => (
    <TransferList
      {...args}
      moveAllRightLabel="Move all right"
      moveAllLeftLabel="Move all left"
      items={[
        { value: 'locked', label: 'Locked', disabled: true },
        { value: 'free', label: 'Free' },
        { value: 'other', label: 'Other' },
      ]}
    />
  ),
}

export const Sizes: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex gap={3}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <TransferList key={size} {...args} size={size} />
      ))}
    </Flex>
  ),
}

export const States: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex gap={3}>
      <TransferList {...args} error />
      <TransferList {...args} disabled />
    </Flex>
  ),
}

// A FormControl: its label names the group, its helper text describes it.
export const InFormControl: Story = {
  parameters: { controls: { include: ['size', 'color', 'error', 'disabled'] } },
  render: ({ error, disabled, size, color, items, ...args }) => (
    <FormControl error={error} disabled={disabled} size={size} color={color}>
      <FormLabel>Fruit</FormLabel>
      <TransferList
        items={items}
        leftLabel={args.leftLabel}
        rightLabel={args.rightLabel}
        moveRightLabel={args.moveRightLabel}
        moveLeftLabel={args.moveLeftLabel}
      />
      <FormHelperText>{error ? 'Choose at least one.' : 'Choose any.'}</FormHelperText>
    </FormControl>
  ),
}

// Right to left the lists swap sides and the chevrons turn around.
export const RightToLeft: Story = {
  render: (args) => (
    <View dir="rtl">
      <TransferList {...args} />
    </View>
  ),
}

const customized = {
  ...darkTheme,
  components: {
    TransferList: {
      defaultProps: {
        shouldShowMoveAll: true,
        hasSelectAll: true,
        moveAllRightLabel: 'Move all right',
        moveAllLeftLabel: 'Move all left',
        color: 'secondary',
      },
      styleOverrides: { items: { height: '8rem' } },
    },
  } satisfies ThemeComponents,
}

// Through the theme: every list's buttons, header and color, and any part's style.
export const Customized: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <ThemeProvider theme={customized}>
      <TransferList
        items={args.items}
        leftLabel={args.leftLabel}
        rightLabel={args.rightLabel}
        moveRightLabel={args.moveRightLabel}
        moveLeftLabel={args.moveLeftLabel}
      />
    </ThemeProvider>
  ),
}

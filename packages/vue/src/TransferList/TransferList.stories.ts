import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { transferListCatalog } from '@gild-ui/core/catalog/entries'
import type { ThemeComponents } from '..'
import { m, p } from '../testing/stories/storiesArgs'
import { buttonColorTokens, textInputSizeTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { Typography } from '../Typography'
import { View } from '../View'
import { ThemeProvider } from '../ThemeProvider'
import { TransferList } from './TransferList'
import type { TransferListProps, TransferListValue } from './TransferList.types'

const meta: Meta = {
  title: 'Theme/TransferList',
  component: storyComponent(TransferList),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'defaultValue',
        'leftLabel',
        'rightLabel',
        'shouldShowMoveAll',
        'hasSelectAll',
        'size',
        'color',
        'error',
        'disabled',
        'p',
        'm',
      ],
    },
  },
  args: exampleArgs(transferListCatalog.example),
  decorators: [
    (story) => {
      const Story = story()
      return { render: () => h(View, { width: '36rem', maxWidth: '100%' }, () => h(Story)) }
    },
  ],
  argTypes: {
    defaultValue: {
      control: 'object',
      description:
        'The values on the right at first, when uncontrolled. Changing it starts the story over.',
      table: { category: 'Content', defaultValue: { summary: '[]' } },
    },
    leftLabel: {
      control: 'text',
      description: "The left list's title, which names it - no built-in English.",
      table: { category: 'Content' },
    },
    rightLabel: {
      control: 'text',
      description: "The right list's title, which names it - no built-in English.",
      table: { category: 'Content' },
    },
    shouldShowMoveAll: {
      control: 'boolean',
      description: 'Adds the buttons that move every enabled item at once.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    hasSelectAll: {
      control: 'boolean',
      description:
        "A checkbox in each list's header - all, some or none - and the count beside it.",
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    size: {
      control: { type: 'select' },
      options: textInputSizeTokens,
      description: "The checkboxes' and buttons' size - resolves against `theme.sizes`.",
      table: { category: 'Layout', defaultValue: { summary: 'md' } },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: "The checkboxes' and buttons' color - resolves to `theme.palette`.",
      table: { category: 'Visual' },
    },
    error: {
      control: 'boolean',
      description: 'The lists take the error color.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Dimmed, every checkbox and button off.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    p,
    m,
  },
}

export default meta
type Story = StoryObj<TransferListProps>

// The default value is only the start: changing the control starts the lists over.
export const Default: Story = {
  render: (args) => ({
    render: () => h(TransferList, { key: JSON.stringify(args.defaultValue), ...args }),
  }),
}

export const MoveAll: Story = {
  args: { shouldShowMoveAll: true },
  render: (args) => ({
    render: () =>
      h(TransferList, {
        key: JSON.stringify(args.defaultValue),
        moveAllRightLabel: 'Move all right',
        moveAllLeftLabel: 'Move all left',
        ...args,
      }),
  }),
}

export const SelectAll: Story = {
  args: { hasSelectAll: true },
  render: (args) => ({
    render: () => h(TransferList, { key: JSON.stringify(args.defaultValue), ...args }),
  }),
}

// The values on the right held by the story, through `v-model`.
const controlled = (args: Readonly<TransferListProps>) => ({
  setup() {
    const value = ref<TransferListValue[]>(['cherry'])
    return () =>
      h(Flex, { gap: 1 }, () => [
        h(TransferList, {
          ...args,
          modelValue: value.value,
          'onUpdate:modelValue': (next: TransferListValue[]) => {
            value.value = next
          },
        }),
        h(Typography, { variant: 'caption' }, () => [
          `On the right: ${value.value.join(', ') || 'none'}`,
        ]),
      ])
  },
})

export const ControlledValue: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => controlled(args),
}

// A disabled item stays where it is: it can't be checked, and move-all leaves it.
export const DisabledItem: Story = {
  args: { shouldShowMoveAll: true, hasSelectAll: true },
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(TransferList, {
        ...args,
        moveAllRightLabel: 'Move all right',
        moveAllLeftLabel: 'Move all left',
        items: [
          { value: 'locked', label: 'Locked', disabled: true },
          { value: 'free', label: 'Free' },
          { value: 'other', label: 'Other' },
        ],
      }),
  }),
}

export const Sizes: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 3 }, () =>
        (['sm', 'md', 'lg'] as const).map((size) => h(TransferList, { key: size, ...args, size }))
      ),
  }),
}

export const States: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 3 }, () => [
        h(TransferList, { ...args, error: true }),
        h(TransferList, { ...args, disabled: true }),
      ]),
  }),
}

// A FormControl: its label names the group, its helper text describes it.
export const InFormControl: Story = {
  parameters: { controls: { include: ['size', 'color', 'error', 'disabled'] } },
  render: (args) => ({
    render: () => {
      const { error, disabled, size, color, items, ...rest } = args
      return h(FormControl, { error, disabled, size, color }, () => [
        h(FormLabel, null, () => 'Fruit'),
        h(TransferList, {
          items,
          leftLabel: rest.leftLabel,
          rightLabel: rest.rightLabel,
          moveRightLabel: rest.moveRightLabel,
          moveLeftLabel: rest.moveLeftLabel,
        }),
        h(FormHelperText, null, () => (error ? 'Choose at least one.' : 'Choose any.')),
      ])
    },
  }),
}

// Right to left the lists swap sides and the chevrons turn around.
export const RightToLeft: Story = {
  render: (args) => ({
    render: () => h(View, { dir: 'rtl' }, () => h(TransferList, { ...args })),
  }),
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
  render: (args) => ({
    render: () =>
      h(ThemeProvider, { theme: customized }, () =>
        h(TransferList, {
          items: args.items,
          leftLabel: args.leftLabel,
          rightLabel: args.rightLabel,
          moveRightLabel: args.moveRightLabel,
          moveLeftLabel: args.moveLeftLabel,
        })
      ),
  }),
}

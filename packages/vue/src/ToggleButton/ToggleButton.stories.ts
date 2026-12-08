import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { toggleButtonCatalog } from '@gild-ui/core/catalog/entries'
import { buttonColorTokens, tableSizeTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Icon } from '../Icon'
import { ToggleButton } from './ToggleButton'
import type { ToggleButtonProps } from './ToggleButton.types'
import { ToggleButtonGroup } from './ToggleButtonGroup'
import type { ToggleButtonValue } from './ToggleButtonGroupContext'

const meta: Meta = {
  title: 'Theme/ToggleButton/ToggleButton',
  component: storyComponent(ToggleButton),
  tags: ['autodocs'],
  render: renderChildren(ToggleButton),
  parameters: {
    layout: 'padded',
    controls: {
      include: ['value', 'isSelected', 'color', 'size', 'fullWidth', 'disabled', 'loading'],
    },
  },
  args: exampleArgs(toggleButtonCatalog.example),
  argTypes: {
    value: {
      control: 'text',
      description: 'The value associated with the button inside a `ToggleButtonGroup`.',
      table: { category: 'Content' },
    },
    isSelected: {
      control: 'boolean',
      description:
        'Active state - inferred from the group value when omitted. Drives `aria-pressed`.',
      table: { category: 'Behavior' },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description:
        'Active-state color - resolves against `theme.palette`. Inherited from the group.',
      table: { category: 'Visual', defaultValue: { summary: 'default' } },
    },
    size: {
      control: { type: 'select' },
      options: tableSizeTokens,
      description:
        'Padding and font size - resolves against `theme.sizes`. Inherited from the group.',
      table: { category: 'Layout', defaultValue: { summary: 'md' } },
    },
    fullWidth: {
      control: 'boolean',
      description: 'Stretches the button to fill its container.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the button. Inherited from the group.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    loading: {
      control: 'boolean',
      description: 'Shows loading indicator and disables the button - e.g. while a toggle saves.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
  },
}

export default meta
type Story = StoryObj

const RANGES = ['Day', 'Week', 'Month'] as const

// A toggle button is one of a set: three ranges, one selected at a time. The controls style each
// button of the set.
const rangeGroup = (props: Readonly<Partial<ToggleButtonProps>>) => ({
  setup() {
    const range = ref<ToggleButtonValue | ToggleButtonValue[] | null>('week')
    return () =>
      h(
        ToggleButtonGroup,
        {
          isExclusive: true,
          modelValue: range.value,
          'onUpdate:modelValue': (next: ToggleButtonValue | ToggleButtonValue[] | null) => {
            range.value = next
          },
          'aria-label': 'Range',
        },
        () =>
          RANGES.map((label) =>
            h(ToggleButton, { ...props, key: label, value: label.toLowerCase() }, () => label)
          )
      )
  },
})

export const Default: Story = {
  render: (args) => {
    const { value: _value, children: _children, ...rest } = args as Record<string, unknown>
    return rangeGroup(rest)
  },
}

export const Standalone: Story = {
  render: () => ({
    setup() {
      const isSelected = ref(false)
      return () =>
        h(
          ToggleButton,
          {
            value: 'check',
            isSelected: isSelected.value,
            onChange: () => {
              isSelected.value = !isSelected.value
            },
            'aria-label': 'check',
          },
          () => h(Icon, { name: 'check', size: '1em', color: 'inherit' })
        )
    },
  }),
}

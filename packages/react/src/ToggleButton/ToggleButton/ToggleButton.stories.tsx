import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { buttonColorTokens, tableSizeTokens } from '../../utils/test/storiesOptions'
import { Icon } from '../../Icon'
import { exampleArgs } from '../../utils/test/renderExample'
import { ToggleButton, type ToggleButtonProps } from './ToggleButton'
import { ToggleButtonGroup } from '../ToggleButtonGroup'
import type { ToggleButtonValue } from '../ToggleButtonGroupContext'
import { toggleButtonCatalog } from '@gild-ui/core/catalog/entries'

const meta: Meta<typeof ToggleButton> = {
  title: 'Theme/ToggleButton/ToggleButton',
  component: ToggleButton,
  tags: ['autodocs'],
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
type Story = StoryObj<typeof ToggleButton>

const RANGES = ['Day', 'Week', 'Month'] as const

// A toggle button is one of a set: three ranges, one selected at a time. The controls style each
// button of the set.
function RangeGroup(props: Readonly<Partial<ToggleButtonProps>>) {
  const [range, setRange] = useState<ToggleButtonValue | ToggleButtonValue[] | null>('week')
  return (
    <ToggleButtonGroup isExclusive value={range} onChange={setRange} aria-label="Range">
      {RANGES.map((label) => (
        <ToggleButton {...props} key={label} value={label.toLowerCase()}>
          {label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}

export const Default: Story = {
  render: ({ value: _value, children: _children, ...args }) => <RangeGroup {...args} />,
}

function StandaloneToggle() {
  const [isSelected, setIsSelected] = useState(false)
  return (
    <ToggleButton
      value="check"
      isSelected={isSelected}
      onChange={() => setIsSelected((prev) => !prev)}
      aria-label="check"
    >
      <Icon name="check" size="1em" color="inherit" />
    </ToggleButton>
  )
}

export const Standalone: Story = {
  render: () => <StandaloneToggle />,
}

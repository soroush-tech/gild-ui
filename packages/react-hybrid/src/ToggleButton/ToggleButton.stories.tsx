import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { toggleButtonArgTypes, toggleButtonControls } from '@gild-ui/shared/stories/ToggleButton'
import { ToggleButton } from './ToggleButton/ToggleButton'
import { ToggleButtonGroup } from './ToggleButtonGroup/ToggleButtonGroup'
import type { ToggleButtonValue } from './ToggleButtonGroupContext'

const meta: Meta<typeof ToggleButton> = {
  title: 'Theme/ToggleButton',
  component: ToggleButton,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: toggleButtonControls },
  },
  args: { value: 'bold', children: 'Bold' },
  argTypes: toggleButtonArgTypes,
}

export default meta
type Story = StoryObj<typeof ToggleButton>

export const Default: Story = {}

export const Selected: Story = { args: { isSelected: true, color: 'primary' } }

type Selection = ToggleButtonValue | ToggleButtonValue[] | null

/** One value at a time, controlled by the story. */
function Alignment() {
  const [value, setValue] = useState<Selection>('left')
  return (
    <ToggleButtonGroup isExclusive value={value} onChange={setValue} aria-label="Alignment">
      <ToggleButton value="left">Left</ToggleButton>
      <ToggleButton value="center">Center</ToggleButton>
      <ToggleButton value="right">Right</ToggleButton>
    </ToggleButtonGroup>
  )
}

/** Any number of values, in a column. */
function Formatting() {
  const [value, setValue] = useState<Selection>(['bold'])
  return (
    <ToggleButtonGroup orientation="vertical" value={value} onChange={setValue} color="primary">
      <ToggleButton value="bold">Bold</ToggleButton>
      <ToggleButton value="italic">Italic</ToggleButton>
      <ToggleButton value="underline">Underline</ToggleButton>
    </ToggleButtonGroup>
  )
}

export const ExclusiveGroup: Story = { render: () => <Alignment /> }

export const MultipleVertical: Story = { render: () => <Formatting /> }

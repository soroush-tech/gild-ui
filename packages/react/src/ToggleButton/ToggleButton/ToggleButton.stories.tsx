import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '#src/Icon'
import { exampleArgs } from '#src/utils/test/renderExample'
import { ToggleButton, type ToggleButtonProps } from './ToggleButton'
import { ToggleButtonGroup } from '../ToggleButtonGroup'
import type { ToggleButtonValue } from '@gild-ui/react-core/ToggleButton/ToggleButtonGroupContext'
import { toggleButtonCatalog } from '@gild-ui/core/catalog/entries'
import { toggleButtonArgTypes, toggleButtonControls } from '@gild-ui/shared/stories/ToggleButton'

const meta: Meta<typeof ToggleButton> = {
  title: 'Theme/ToggleButton/ToggleButton',
  component: ToggleButton,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: toggleButtonControls },
  },
  args: exampleArgs(toggleButtonCatalog.example),
  argTypes: toggleButtonArgTypes,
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

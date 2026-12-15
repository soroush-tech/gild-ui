import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { checkboxArgTypes, checkboxControls } from '@gild-ui/shared/stories/Checkbox'
import { m } from '@gild-ui/shared/stories/storiesArgs'
import { Flex } from '../Flex'
import { Checkbox } from './Checkbox'

const meta: Meta<typeof Checkbox> = {
  title: 'Theme/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: checkboxControls },
  },
  argTypes: {
    ...checkboxArgTypes,
    children: {
      control: 'text',
      description: 'Label text rendered next to the checkbox.',
      table: { category: 'Content' },
    },
    m,
  },
}

export default meta
type Story = StoryObj<typeof Checkbox>

export const Default: Story = { args: { children: 'Accept the terms' } }

export const States: Story = {
  render: () => (
    <Flex flexDirection="column" gap={2}>
      <Checkbox>Unchecked</Checkbox>
      <Checkbox defaultChecked color="primary">
        Checked
      </Checkbox>
      <Checkbox indeterminate color="secondary">
        Indeterminate
      </Checkbox>
      <Checkbox disabled>Disabled</Checkbox>
    </Flex>
  ),
}

function Controlled() {
  const [isChecked, setChecked] = useState(false)
  return (
    <Checkbox checked={isChecked} onChange={(event) => setChecked(event.target.checked)}>
      {isChecked ? 'On' : 'Off'}
    </Checkbox>
  )
}

export const ControlledState: Story = { render: () => <Controlled /> }

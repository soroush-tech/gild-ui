import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { radioArgTypes, radioControls } from '@gild-ui/shared/stories/Radio'
import { m } from '@gild-ui/shared/stories/storiesArgs'
import { Flex } from '../Flex'
import { Radio } from './Radio'

const meta: Meta<typeof Radio> = {
  title: 'Theme/Radio',
  component: Radio,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: radioControls },
  },
  argTypes: {
    ...radioArgTypes,
    children: {
      control: 'text',
      description: 'Label text rendered next to the radio.',
      table: { category: 'Content' },
    },
    m,
  },
}

export default meta
type Story = StoryObj<typeof Radio>

export const Default: Story = { args: { children: 'Apple' } }

function Group() {
  const [fruit, setFruit] = useState('apple')
  return (
    <Flex flexDirection="column" gap={2}>
      {['apple', 'pear', 'plum'].map((each) => (
        <Radio
          key={each}
          name="fruit"
          value={each}
          color="primary"
          checked={fruit === each}
          onChange={() => setFruit(each)}
        >
          {each}
        </Radio>
      ))}
    </Flex>
  )
}

/** A group is the value the app holds: the same on the web and on a phone. */
export const ControlledGroup: Story = { render: () => <Group /> }

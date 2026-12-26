import type { Meta, StoryObj } from '@storybook/react-vite'
import { scrollAreaAxesValues } from '@gild-ui/core/catalog/entries'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { ScrollArea } from './ScrollArea'

const notes = Array.from({ length: 24 }, (_, index) => `Note ${index + 1}`)

const meta: Meta<typeof ScrollArea> = {
  title: 'Theme/ScrollArea',
  component: ScrollArea,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['axes', 'maxHeight'] },
  },
  // Named and in the tab order, so the keyboard scrolls it too.
  args: { axes: 'y', maxHeight: '240px', 'aria-label': 'Notes', tabIndex: 0, children: null },
  argTypes: {
    axes: {
      control: { type: 'inline-radio' },
      options: scrollAreaAxesValues,
      description: 'Which ways it scrolls.',
      table: { category: 'Behavior', defaultValue: { summary: 'y' } },
    },
    maxHeight: {
      control: 'text',
      description: 'A ceiling for an area that otherwise grows with its content.',
      table: { category: 'Layout' },
    },
  },
  render: (args) => (
    <ScrollArea {...args}>
      <Flex gap={1} p={2}>
        {notes.map((note) => (
          <Typography key={note} variant="body2">
            {note}
          </Typography>
        ))}
      </Flex>
    </ScrollArea>
  ),
}

export default meta
type Story = StoryObj<typeof ScrollArea>

export const Default: Story = {}

/** The notes in a row, scrolled sideways. */
export const Sideways: Story = {
  args: { axes: 'x', maxHeight: undefined },
  render: (args) => (
    <ScrollArea {...args}>
      <Flex flexDirection="row" gap={2} p={2}>
        {notes.map((note) => (
          <Typography key={note} variant="body2" noWrap>
            {note}
          </Typography>
        ))}
      </Flex>
    </ScrollArea>
  ),
}

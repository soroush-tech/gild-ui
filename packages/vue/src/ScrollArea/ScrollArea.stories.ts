import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { scrollAreaAxesValues, scrollAreaCatalog } from '@gild-ui/core/catalog/entries'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Paper } from '../Paper'
import { Typography } from '../Typography'
import { View } from '../View'
import { ScrollArea } from './ScrollArea'

const meta: Meta = {
  title: 'Theme/ScrollArea',
  component: storyComponent(ScrollArea),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['axes', 'maxHeight'] },
  },
  args: { ...exampleArgs(scrollAreaCatalog.example), children: undefined },
  decorators: [
    (story) => {
      const Story = story()
      return { render: () => h(View, { padding: 4, width: '360px' }, () => h(Story)) }
    },
  ],
  argTypes: {
    axes: {
      control: { type: 'inline-radio' },
      options: scrollAreaAxesValues,
      description: 'Which ways it scrolls.',
      table: { category: 'Behavior', defaultValue: { summary: 'y' } },
    },
    maxHeight: {
      control: 'number',
      description: 'A ceiling for an area that otherwise grows with its content, in pixels.',
      table: { category: 'Layout' },
    },
  },
}

export default meta
type Story = StoryObj

const notes = Array.from({ length: 24 }, (_, index) => `Note ${index + 1}`)

const list = () =>
  h(Flex, { flexDirection: 'column', gap: 1, padding: 2 }, () =>
    notes.map((note) => h(Typography, { key: note, variant: 'body2' }, () => note))
  )

// The notes in a row, each on one line.
const tags = () =>
  h(Flex, { flexDirection: 'row', gap: 2, padding: 2, width: 'max-content' }, () =>
    notes.map((note) =>
      h(Typography, { key: note, variant: 'body2', whiteSpace: 'nowrap' }, () => note)
    )
  )

// The notes in a column, each line wider than the area.
const wideList = () =>
  h(Flex, { flexDirection: 'column', gap: 1, padding: 2, width: 'max-content' }, () =>
    notes.map((note) =>
      h(
        Typography,
        { key: note, variant: 'body2', whiteSpace: 'nowrap' },
        () => `${note} - and a line that is wider than the area that holds it`
      )
    )
  )

export const Default: Story = {
  render: (args) => ({
    render: () =>
      h(Paper, { p: 0 }, () =>
        h(ScrollArea, { ...args, 'aria-label': 'Notes', tabIndex: 0 }, list)
      ),
  }),
}

export const Sideways: Story = {
  args: { axes: 'x', maxHeight: undefined },
  render: (args) => ({
    render: () =>
      h(Paper, { p: 0 }, () =>
        h(ScrollArea, { ...args, 'aria-label': 'Tags', tabIndex: 0 }, () => tags())
      ),
  }),
}

export const BothWays: Story = {
  args: { axes: 'both', maxHeight: 160 },
  render: (args) => ({
    render: () =>
      h(Paper, { p: 0 }, () =>
        h(ScrollArea, { ...args, 'aria-label': 'Table of notes', tabIndex: 0 }, () => wideList())
      ),
  }),
}

// A card with rounded corners: the drawn bar lies over the content, so the corner stays clean.
export const InARoundedPanel: Story = {
  args: { maxHeight: 200 },
  render: (args) => ({
    render: () =>
      h(Paper, { p: 0, borderRadius: 'lg', overflow: 'hidden' }, () =>
        h(ScrollArea, { ...args, 'aria-label': 'Notes', tabIndex: 0 }, list)
      ),
  }),
}

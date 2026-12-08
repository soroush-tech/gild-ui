import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import {
  bg,
  opacity,
  cursor,
  p,
  m,
  width,
  height,
  minWidth,
  minHeight,
  maxWidth,
  maxHeight,
  display,
  position,
  border,
  borderWidth,
  borderStyle,
  borderColor,
  borderRadius,
} from '../testing/stories/storiesArgs'
import { storyComponent } from '../testing/stories/renderExample'
import { StyleSheet } from '..'
import { Table } from './Table'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'
import { TableRow } from './TableRow'
import { TableCell } from './TableCell'
import { TableContainer } from './TableContainer'

const cellOverrides = StyleSheet.create({ noWrap: { whiteSpace: 'nowrap' } })

const columns = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`)

const meta: Meta = {
  title: 'Theme/Table/TableContainer',
  component: storyComponent(TableContainer),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        // visual
        'bg',
        'opacity',
        'cursor',
        // space
        'p',
        'm',
        // layout
        'width',
        'height',
        'minWidth',
        'minHeight',
        'maxWidth',
        'maxHeight',
        'display',
        'position',
        // border
        'border',
        'borderWidth',
        'borderStyle',
        'borderColor',
        'borderRadius',
      ],
    },
  },
  argTypes: {
    bg,
    opacity,
    cursor,
    p,
    m,
    width,
    height,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
    display,
    position,
    border,
    borderWidth,
    borderStyle,
    borderColor,
    borderRadius,
  },
}

export default meta
type Story = StoryObj

export const WideTableScrolls: Story = {
  args: { maxWidth: '480px' },
  render: (args) => ({
    render: () =>
      h(TableContainer, args, () =>
        h(Table, null, () => [
          h(TableHead, null, () =>
            h(TableRow, null, () =>
              columns.map((column) =>
                h(TableCell, { key: column, style: cellOverrides.noWrap }, () => column)
              )
            )
          ),
          h(TableBody, null, () =>
            h(TableRow, null, () =>
              columns.map((column) =>
                h(TableCell, { key: column, align: 'right' }, () => column.length)
              )
            )
          ),
        ])
      ),
  }),
}

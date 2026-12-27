import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { tableContainerArgTypes, tableContainerControls } from '@gild-ui/shared/stories/Table'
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
    controls: { include: tableContainerControls },
  },
  argTypes: tableContainerArgTypes,
}

export default meta
type Story = StoryObj

// The head row: a cell for each column, its name kept on one line.
const metricsHeadRow = () =>
  h(TableRow, null, () =>
    columns.map((column) =>
      h(TableCell, { key: column, style: cellOverrides.noWrap }, () => column)
    )
  )

// The body row: a number for each column.
const metricsRow = () =>
  h(TableRow, null, () =>
    columns.map((column) => h(TableCell, { key: column, align: 'right' }, () => column.length))
  )

// A box that scrolls is reached by the keyboard too: a named region in the tab order, as a page
// gives a wide table.
export const WideTableScrolls: Story = {
  args: { maxWidth: '480px' },
  render: (args) => ({
    render: () =>
      h(TableContainer, { ...args, role: 'region', 'aria-label': 'Metrics', tabindex: 0 }, () =>
        h(Table, null, () => [
          h(TableHead, null, () => metricsHeadRow()),
          h(TableBody, null, () => metricsRow()),
        ])
      ),
  }),
}

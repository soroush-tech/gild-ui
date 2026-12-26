import type { Meta, StoryObj } from '@storybook/react-vite'
import { tableContainerArgTypes, tableContainerControls } from '@gild-ui/shared/stories/Table'
import { StyleSheet } from '@gild-ui/react-core/style/styled'
import { Table } from '../Table'
import { TableHead } from '../TableHead'
import { TableBody } from '../TableBody'
import { TableRow } from '../TableRow'
import { TableCell } from '../TableCell'
import { TableContainer } from './TableContainer'

const cellOverrides = StyleSheet.create({ noWrap: { whiteSpace: 'nowrap' } })

const columns = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`)

const meta: Meta<typeof TableContainer> = {
  title: 'Theme/Table/TableContainer',
  component: TableContainer,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableContainerControls },
  },
  argTypes: tableContainerArgTypes,
}

export default meta
type Story = StoryObj<typeof TableContainer>

// A box that scrolls is reached by the keyboard too: a named region in the tab order, as a page
// gives a wide table.
export const WideTableScrolls: Story = {
  args: { maxWidth: '480px' },
  render: (args) => (
    <TableContainer {...args} role="region" aria-label="Metrics" tabIndex={0}>
      <Table>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell key={column} style={cellOverrides.noWrap}>
                {column}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            {columns.map((column) => (
              <TableCell key={column} align="right">
                {column.length}
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  ),
}

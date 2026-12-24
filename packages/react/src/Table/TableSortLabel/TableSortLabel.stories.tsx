import type { Meta, StoryObj } from '@storybook/react-vite'
import { tableSortLabelArgTypes, tableSortLabelControls } from '@gild-ui/shared/stories/Table'
import { Table } from '../Table'
import { TableHead } from '../TableHead'
import { TableBody } from '../TableBody'
import { TableRow } from '../TableRow'
import { TableCell } from '../TableCell'
import { TableControl } from '../TableControl'
import { useTableSort } from '@gild-ui/react-core/Table/hooks/useTableSort'
import { exampleArgs } from '#src/utils/test/renderExample'
import { TableSortLabel } from './TableSortLabel'
import { tableSortLabelCatalog } from '@gild-ui/core/catalog/entries'

const meta: Meta<typeof TableSortLabel> = {
  title: 'Theme/Table/TableSortLabel',
  component: TableSortLabel,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableSortLabelControls },
  },
  args: exampleArgs(tableSortLabelCatalog.example),
  argTypes: tableSortLabelArgTypes,
}

export default meta
type Story = StoryObj<typeof TableSortLabel>

// Controls apply to every sort label so the effect is visible across the header.
export const Default: Story = {
  render: ({ children, ...args }) => (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>
            <TableSortLabel {...args}>{children}</TableSortLabel>
          </TableCell>
          <TableCell>
            <TableSortLabel {...args}>Region</TableSortLabel>
          </TableCell>
          <TableCell align="right">
            <TableSortLabel {...args}>Latency (ms)</TableSortLabel>
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.name} isHoverable>
            <TableCell>{row.name}</TableCell>
            <TableCell>fra1</TableCell>
            <TableCell align="right">{row.latency}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
}

const rows = [
  { name: 'web', latency: 42 },
  { name: 'api', latency: 87 },
  { name: 'worker', latency: 213 },
]

function SortableTable() {
  const sort = useTableSort(['name', 'latency'])

  return (
    <Table shouldHideSortIcon={false}>
      <TableHead>
        <TableRow>
          <TableCell sortDirection={sort.name.isActive ? sort.name.direction : undefined}>
            <TableSortLabel {...sort.name}>Service</TableSortLabel>
          </TableCell>
          <TableCell
            align="right"
            sortDirection={sort.latency.isActive ? sort.latency.direction : undefined}
          >
            <TableSortLabel {...sort.latency}>Latency (ms)</TableSortLabel>
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableControl data={rows} sort={sort}>
          {(row) => (
            <TableRow key={row.name} isHoverable>
              <TableCell>{row.name}</TableCell>
              <TableCell align="right">{row.latency}</TableCell>
            </TableRow>
          )}
        </TableControl>
      </TableBody>
    </Table>
  )
}

export const SortableColumns: Story = {
  render: () => <SortableTable />,
}

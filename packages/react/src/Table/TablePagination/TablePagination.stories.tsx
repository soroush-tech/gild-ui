import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  tablePaginationArgTypes,
  tablePaginationCellArgTypes,
  tablePaginationCellControls,
  tablePaginationColspan,
  tablePaginationControls,
} from '@gild-ui/shared/stories/Table'
import { Table } from '../Table'
import { TableHead } from '../TableHead'
import { TableBody } from '../TableBody'
import { TableFooter } from '../TableFooter'
import { TableRow } from '../TableRow'
import { TableCell } from '../TableCell'
import { TableControl } from '../TableControl'
import { useTablePagination } from '@gild-ui/react-core/Table/hooks/useTablePagination'
import { exampleArgs } from '#src/utils/test/renderExample'
import { TablePagination } from './TablePagination'
import { tablePaginationCatalog } from '@gild-ui/core/catalog/entries'

const meta: Meta<typeof TablePagination> = {
  title: 'Theme/Table/TablePagination',
  component: TablePagination,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [...tablePaginationControls, 'colSpan', ...tablePaginationCellControls],
    },
  },
  args: exampleArgs(tablePaginationCatalog.example),
  argTypes: {
    ...tablePaginationArgTypes,
    colSpan: tablePaginationColspan,
    ...tablePaginationCellArgTypes,
  },
}

export default meta
type Story = StoryObj<typeof TablePagination>

const REGIONS = ['fra1', 'iad1', 'sfo1', 'sin1'] as const
const STATUSES = ['healthy', 'healthy', 'healthy', 'degraded'] as const

const services = Array.from({ length: 57 }, (_, i) => ({
  name: `service-${String(i + 1).padStart(2, '0')}`,
  region: REGIONS[i % REGIONS.length],
  status: STATUSES[(i * 7) % STATUSES.length],
  latency: 8 + ((i * 13) % 220),
}))

const sliceForPage = (page: number, rowsPerPage: number) =>
  rowsPerPage === -1 ? services : services.slice(page * rowsPerPage, (page + 1) * rowsPerPage)

const serviceRows = (rows: typeof services) =>
  rows.map((row) => (
    <TableRow key={row.name} isHoverable>
      <TableCell>{row.name}</TableCell>
      <TableCell>{row.region}</TableCell>
      <TableCell>{row.status}</TableCell>
      <TableCell align="right">{row.latency}</TableCell>
    </TableRow>
  ))

const headRow = (
  <TableRow>
    <TableCell>Service</TableCell>
    <TableCell>Region</TableCell>
    <TableCell>Status</TableCell>
    <TableCell align="right">Latency (ms)</TableCell>
  </TableRow>
)

// The body slices the 57-row dataset by the page/rowsPerPage controls, so
// paging through the args shows real data changing.
export const Default: Story = {
  args: { count: services.length },
  render: (args) => (
    <Table size="sm">
      <TableHead>{headRow}</TableHead>
      <TableBody>{serviceRows(sliceForPage(args.page, args.rowsPerPage))}</TableBody>
      <TableFooter>
        <TableRow>
          <TablePagination {...args} />
        </TableRow>
      </TableFooter>
    </Table>
  ),
}

function PaginatedTable() {
  const pagination = useTablePagination({ defaultRowsPerPage: 10 })

  return (
    <Table size="sm">
      <TableHead>{headRow}</TableHead>
      <TableBody>
        <TableControl data={services} pagination={pagination}>
          {(row) => (
            <TableRow key={row.name} isHoverable>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.region}</TableCell>
              <TableCell>{row.status}</TableCell>
              <TableCell align="right">{row.latency}</TableCell>
            </TableRow>
          )}
        </TableControl>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TablePagination
            count={services.length}
            {...pagination}
            shouldShowFirstButton
            shouldShowLastButton
          />
        </TableRow>
      </TableFooter>
    </Table>
  )
}

export const InAFullTable: Story = {
  render: () => <PaginatedTable />,
}

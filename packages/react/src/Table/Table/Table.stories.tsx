import type { Meta, StoryObj } from '@storybook/react-vite'
import { tableArgTypes, tableControls } from '@gild-ui/shared/stories/Table'
import { TableContainer } from '../TableContainer'
import { TableHead } from '../TableHead'
import { TableBody } from '../TableBody'
import { TableFooter } from '../TableFooter'
import { TableRow } from '../TableRow'
import { TableCell } from '../TableCell'
import { TableSortLabel } from '../TableSortLabel'
import { TableControl } from '../TableControl'
import { useTablePagination } from '@gild-ui/react-core/Table/hooks/useTablePagination'
import { useTableSelection } from '@gild-ui/react-core/Table/hooks/useTableSelection'
import { useTableSort, type TableSortMap } from '@gild-ui/react-core/Table/hooks/useTableSort'
import { TablePagination } from '../TablePagination'
import { Checkbox } from '#src/Checkbox'
import { Typography } from '@gild-ui/react-core/Typography'
import { Table, type TableProps } from './Table'

const deployments = [
  { service: 'web', region: 'fra1', status: 'healthy', latency: 42 },
  { service: 'api', region: 'fra1', status: 'healthy', latency: 87 },
  { service: 'worker', region: 'iad1', status: 'degraded', latency: 213 },
  { service: 'cron', region: 'iad1', status: 'healthy', latency: 55 },
  { service: 'edge', region: 'sin1', status: 'healthy', latency: 12 },
  { service: 'db-proxy', region: 'fra1', status: 'healthy', latency: 31 },
  { service: 'queue', region: 'sfo1', status: 'degraded', latency: 158 },
  { service: 'auth', region: 'fra1', status: 'healthy', latency: 64 },
  { service: 'cdn', region: 'global', status: 'healthy', latency: 8 },
  { service: 'search', region: 'iad1', status: 'healthy', latency: 96 },
  { service: 'mailer', region: 'sfo1', status: 'healthy', latency: 120 },
  { service: 'metrics', region: 'sin1', status: 'degraded', latency: 176 },
]

// Sortable Service/Region/Status/Latency header cells - shared by the tables below
// (SelectableTable prepends a checkbox cell before these).
function ServiceHeadCells({ sort }: Readonly<{ sort: TableSortMap<'service' | 'latency'> }>) {
  return (
    <>
      <TableCell sortDirection={sort.service.isActive ? sort.service.direction : undefined}>
        <TableSortLabel {...sort.service}>Service</TableSortLabel>
      </TableCell>
      <TableCell>Region</TableCell>
      <TableCell>Status</TableCell>
      <TableCell
        align="right"
        sortDirection={sort.latency.isActive ? sort.latency.direction : undefined}
      >
        <TableSortLabel {...sort.latency}>Latency (ms)</TableSortLabel>
      </TableCell>
    </>
  )
}

/** Sortable deployments table - extra children (e.g. a TableFooter) render after the body. */
function DeploymentsTable({ children, ...tableProps }: Readonly<TableProps>) {
  const sort = useTableSort(['service', 'latency'])

  return (
    <Table {...tableProps}>
      <TableHead>
        <TableRow>
          <ServiceHeadCells sort={sort} />
        </TableRow>
      </TableHead>
      <TableBody>
        <TableControl data={deployments} sort={sort}>
          {(row) => (
            <TableRow key={row.service} isHoverable>
              <TableCell>{row.service}</TableCell>
              <TableCell>{row.region}</TableCell>
              <TableCell>{row.status}</TableCell>
              <TableCell align="right">{row.latency}</TableCell>
            </TableRow>
          )}
        </TableControl>
      </TableBody>
      {children}
    </Table>
  )
}

const meta: Meta<typeof Table> = {
  title: 'Theme/Table/Table',
  component: Table,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableControls },
  },
  argTypes: tableArgTypes,
}

export default meta
type Story = StoryObj<typeof Table>

export const Default: Story = {
  render: (args) => <DeploymentsTable {...args} />,
}

export const Composed: Story = {
  render: (args) => (
    <TableContainer maxHeight="320px" borderColor="light" borderWidth="thin" borderStyle="solid">
      <DeploymentsTable hasStickyHeader {...args}>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Total services</TableCell>
            <TableCell align="right">{deployments.length}</TableCell>
          </TableRow>
        </TableFooter>
      </DeploymentsTable>
    </TableContainer>
  ),
}

export const Dense: Story = {
  render: () => <DeploymentsTable size="sm" bg="paper" />,
}

/**
 * Row selection - `useTableSelection` keeps the selection keyed by row identity,
 * so it survives page flips and re-sorting; select-all/indeterminate run
 * against the whole dataset, not the visible page.
 */
function SelectableTable() {
  const selection = useTableSelection(deployments.map((row) => row.service))
  const pagination = useTablePagination({ defaultRowsPerPage: 5 })
  const sort = useTableSort(['service', 'latency'])

  return (
    <Table size="sm" shouldHideSortIcon={false}>
      <TableHead>
        <TableRow>
          <TableCell>
            <Checkbox
              size="sm"
              color="primary"
              {...selection.all}
              aria-label="Select all deployments"
            />
          </TableCell>
          <ServiceHeadCells sort={sort} />
        </TableRow>
      </TableHead>
      <TableBody>
        <TableControl data={deployments} sort={sort} pagination={pagination}>
          {(row) => (
            <TableRow key={row.service} isHoverable isSelected={selection.isSelected(row.service)}>
              <TableCell>
                <Checkbox
                  size="sm"
                  color="primary"
                  {...selection.row(row.service)}
                  aria-label={`Select ${row.service}`}
                />
              </TableCell>
              <TableCell>{row.service}</TableCell>
              <TableCell>{row.region}</TableCell>
              <TableCell>{row.status}</TableCell>
              <TableCell align="right">{row.latency}</TableCell>
            </TableRow>
          )}
        </TableControl>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>
            <Typography variant="caption" color="secondary" as="span">
              {selection.selected.length} of {deployments.length} selected
            </Typography>
          </TableCell>
          <TablePagination
            count={deployments.length}
            {...pagination}
            rowsPerPageOptions={[5, 10]}
            colSpan={3}
          />
        </TableRow>
      </TableFooter>
    </Table>
  )
}

export const RowSelection: Story = {
  render: () => <SelectableTable />,
}

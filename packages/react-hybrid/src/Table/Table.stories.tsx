import type { Meta, StoryObj } from '@storybook/react-vite'
import { tableArgTypes, tableControls } from '@gild-ui/shared/stories/Table'
import { Checkbox } from '../Checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableControl,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  useTablePagination,
  useTableSelection,
  useTableSort,
  type TableProps,
  type TableSortMap,
} from '.'

const deployments = [
  { service: 'web', region: 'fra1', status: 'healthy', latency: 42 },
  { service: 'api', region: 'fra1', status: 'healthy', latency: 87 },
  { service: 'worker', region: 'iad1', status: 'degraded', latency: 213 },
  { service: 'cron', region: 'iad1', status: 'healthy', latency: 55 },
  { service: 'edge', region: 'sin1', status: 'healthy', latency: 12 },
  { service: 'db-proxy', region: 'fra1', status: 'healthy', latency: 31 },
  { service: 'queue', region: 'sfo1', status: 'degraded', latency: 158 },
  { service: 'auth', region: 'fra1', status: 'healthy', latency: 64 },
]

// The sortable header cells, shared by the tables below.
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

/** A sortable table of deployments; extra children (a `TableFooter`) come after the body. */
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
  title: 'Theme/Table',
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

// A bounded container: the head sticks (its cells on the web, a scroll view of the sections on a phone).
export const Composed: Story = {
  render: (args) => (
    <TableContainer maxHeight="240px">
      <DeploymentsTable hasStickyHeader maxHeight="240px" {...args}>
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

/** Rows chosen by key, kept across pages and sorts; select-all runs against the whole dataset. */
function SelectableTable() {
  const selection = useTableSelection(deployments.map((row) => row.service))
  const pagination = useTablePagination({ defaultRowsPerPage: 5 })
  const sort = useTableSort(['service', 'latency'])
  return (
    <Table size="sm" shouldHideSortIcon={false}>
      <TableHead>
        <TableRow>
          <TableCell>
            <Checkbox size="sm" {...selection.all} aria-label="Select all deployments" />
          </TableCell>
          <ServiceHeadCells sort={sort} />
        </TableRow>
      </TableHead>
      <TableBody>
        <TableControl data={deployments} sort={sort} pagination={pagination}>
          {(row) => (
            <TableRow key={row.service} isSelected={selection.isSelected(row.service)}>
              <TableCell>
                <Checkbox
                  size="sm"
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
          <TablePagination
            count={deployments.length}
            rowsPerPageOptions={[5, 10]}
            {...pagination}
          />
        </TableRow>
      </TableFooter>
    </Table>
  )
}

export const Selectable: Story = {
  render: () => <SelectableTable />,
}

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h, type ComputedRef } from 'vue'
import { tableArgTypes, tableControls } from '@gild-ui/shared/stories/Table'
import { storyComponent } from '../testing/stories/renderExample'
import { TableContainer } from './TableContainer'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'
import { TableFooter } from './TableFooter'
import { TableRow } from './TableRow'
import { TableCell } from './TableCell'
import { TableSortLabel } from './TableSortLabel'
import { TableControl } from './TableControl'
import { useTablePagination } from './useTablePagination'
import { useTableSelection, type TableSelection } from './useTableSelection'
import { useTableSort, type TableSortMap } from './useTableSort'
import { TablePagination } from './TablePagination'
import { Checkbox } from '../Checkbox'
import { Typography } from '../Typography'
import { Table } from './Table'
import type { TableProps } from './Table.types'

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

type Deployment = (typeof deployments)[number]

// Sortable Service/Region/Status/Latency header cells - shared by the tables below
// (SelectableTable prepends a checkbox cell before these).
const serviceHeadCells = (sort: TableSortMap<'service' | 'latency'>) => [
  h(TableCell, { sortDirection: sort.service.isActive ? sort.service.direction : undefined }, () =>
    h(TableSortLabel, { ...sort.service }, () => 'Service')
  ),
  h(TableCell, null, () => 'Region'),
  h(TableCell, null, () => 'Status'),
  h(
    TableCell,
    { align: 'right', sortDirection: sort.latency.isActive ? sort.latency.direction : undefined },
    () => h(TableSortLabel, { ...sort.latency }, () => 'Latency (ms)')
  ),
]

// The four cells of a deployment.
const deploymentCells = ({ service, region, status, latency }: Deployment) => [
  h(TableCell, null, () => service),
  h(TableCell, null, () => region),
  h(TableCell, null, () => status),
  h(TableCell, { align: 'right' }, () => latency),
]

// The default slot of `TableControl` draws one row, given `{ row, index }`.
const deploymentRow = ({ row }: { row: unknown }) => {
  const deployment = row as Deployment
  return h(TableRow, { key: deployment.service, isHoverable: true }, () =>
    deploymentCells(deployment)
  )
}

/**
 * Sortable deployments table - its attributes are the `Table`'s props; its default slot (e.g. a
 * TableFooter) renders after the body.
 */
const DeploymentsTable = defineComponent(
  (_, { attrs, slots }) => {
    const sort = useTableSort(['service', 'latency'])

    return () =>
      h(Table, attrs as TableProps, () => [
        h(TableHead, null, () => h(TableRow, null, () => serviceHeadCells(sort.value))),
        h(TableBody, null, () =>
          h(TableControl, { data: deployments, sort: sort.value }, { default: deploymentRow })
        ),
        slots.default?.(),
      ])
  },
  { name: 'DeploymentsTable', inheritAttrs: false }
)

const meta: Meta = {
  title: 'Theme/Table/Table',
  component: storyComponent(Table),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableControls },
  },
  argTypes: tableArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => ({ render: () => h(DeploymentsTable, args) }),
}

// The footer of the composed table: the count of services.
const totalServicesFooter = () =>
  h(TableFooter, null, () =>
    h(TableRow, null, () => [
      h(TableCell, { colspan: 3 }, () => 'Total services'),
      h(TableCell, { align: 'right' }, () => deployments.length),
    ])
  )

export const Composed: Story = {
  render: (args) => ({
    render: () =>
      h(
        TableContainer,
        { maxHeight: '320px', borderColor: 'light', borderWidth: 'thin', borderStyle: 'solid' },
        () => h(DeploymentsTable, { hasStickyHeader: true, ...args }, () => totalServicesFooter())
      ),
  }),
}

export const Dense: Story = {
  render: () => ({ render: () => h(DeploymentsTable, { size: 'sm', bg: 'paper' }) }),
}

type Selection = ComputedRef<TableSelection<string>>

// A checkbox of the selection, in a cell: `props` are the selection's props for it.
const selectCell = (props: object, label: string) =>
  h(TableCell, null, () =>
    h(Checkbox, { size: 'sm', color: 'primary', ...props, 'aria-label': label })
  )

// A selectable row: its checkbox, then the deployment's cells.
const selectableRow = (selection: Selection, deployment: Deployment) =>
  h(
    TableRow,
    {
      key: deployment.service,
      isHoverable: true,
      isSelected: selection.value.isSelected(deployment.service),
    },
    () => [
      selectCell(selection.value.row(deployment.service), `Select ${deployment.service}`),
      ...deploymentCells(deployment),
    ]
  )

// The count of the selected rows, in a cell of the footer.
const selectedCountCell = (selection: Selection) =>
  h(TableCell, { colspan: 2 }, () =>
    h(
      Typography,
      { variant: 'caption', color: 'secondary', as: 'span' },
      () => `${selection.value.selected.length} of ${deployments.length} selected`
    )
  )

/**
 * Row selection - `useTableSelection` keeps the selection keyed by row identity,
 * so it survives page flips and re-sorting; select-all/indeterminate run
 * against the whole dataset, not the visible page.
 */
const SelectableTable = defineComponent(
  () => {
    const selection = useTableSelection(deployments.map((row) => row.service))
    const pagination = useTablePagination({ defaultRowsPerPage: 5 })
    const sort = useTableSort(['service', 'latency'])

    return () =>
      h(Table, { size: 'sm', shouldHideSortIcon: false }, () => [
        h(TableHead, null, () =>
          h(TableRow, null, () => [
            selectCell(selection.value.all, 'Select all deployments'),
            ...serviceHeadCells(sort.value),
          ])
        ),
        h(TableBody, null, () =>
          h(
            TableControl,
            { data: deployments, sort: sort.value, pagination: pagination.value },
            { default: ({ row }: { row: unknown }) => selectableRow(selection, row as Deployment) }
          )
        ),
        h(TableFooter, null, () =>
          h(TableRow, null, () => [
            selectedCountCell(selection),
            h(TablePagination, {
              count: deployments.length,
              ...pagination.value,
              rowsPerPageOptions: [5, 10],
              colspan: 3,
            }),
          ])
        ),
      ])
  },
  { name: 'SelectableTable' }
)

export const RowSelection: Story = {
  render: () => ({ render: () => h(SelectableTable) }),
}

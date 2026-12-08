import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h } from 'vue'
import { tablePaginationCatalog } from '@gild-ui/core/catalog/entries'
import {
  bg,
  p,
  m,
  paginationCount,
  shouldShowFirstButton,
  shouldShowLastButton,
} from '../testing/stories/storiesArgs'
import {
  tableSizeTokens,
  tableCellPaddingTokens,
  textColorTokens,
} from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Table } from './Table'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'
import { TableFooter } from './TableFooter'
import { TableRow } from './TableRow'
import { TableCell } from './TableCell'
import { TableControl } from './TableControl'
import { useTablePagination } from './useTablePagination'
import { TablePagination } from './TablePagination'

const meta: Meta = {
  title: 'Theme/Table/TablePagination',
  component: storyComponent(TablePagination),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        // component
        'count',
        'page',
        'rowsPerPage',
        'rowsPerPageOptions',
        'disabled',
        'shouldShowFirstButton',
        'shouldShowLastButton',
        'rowsPerPageLabel',
        'colspan',
        // inherited TableCell styling
        'size',
        'cellPadding',
        'color',
        'bg',
        'p',
        'm',
      ],
    },
  },
  args: exampleArgs(tablePaginationCatalog.example),
  argTypes: {
    count: paginationCount,
    page: {
      control: { type: 'number', min: 0 },
      description: 'Zero-based current page (controlled).',
      table: { category: 'Behavior' },
    },
    rowsPerPage: {
      control: { type: 'number', min: -1 },
      description: 'Rows per page; `-1` shows all rows (controlled).',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables all controls.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    shouldShowFirstButton,
    shouldShowLastButton,
    rowsPerPageLabel: {
      control: 'text',
      description: 'Label for the rows-per-page selector - the `rowsPerPageLabel` slot.',
      table: { category: 'Content', defaultValue: { summary: 'Rows per page:' } },
    },
    rowsPerPageOptions: {
      control: 'object',
      description:
        'Selector options - numbers or `{ label, value }`; fewer than two hides the selector.',
      table: { category: 'Content', defaultValue: { summary: '[10, 25, 50, 100]' } },
    },
    colspan: {
      control: { type: 'number', min: 1 },
      description: 'Spans the footer row.',
      table: { category: 'Layout', defaultValue: { summary: '1000' } },
    },
    size: {
      control: { type: 'select' },
      options: tableSizeTokens,
      description: 'Cell density - inherited from the `Table`, overridable here.',
      table: { category: 'Layout' },
    },
    cellPadding: {
      control: { type: 'select' },
      options: tableCellPaddingTokens,
      description: 'Padding mode - inherited from the `Table`. `none` zeroes padding.',
      table: { category: 'Layout' },
    },
    color: {
      control: { type: 'select' },
      options: textColorTokens,
      description: 'Text color - resolves against `theme.text`.',
      table: { category: 'Visual' },
    },
    bg,
    p,
    m,
  },
}

export default meta
type Story = StoryObj

const REGIONS = ['fra1', 'iad1', 'sfo1', 'sin1'] as const
const STATUSES = ['healthy', 'healthy', 'healthy', 'degraded'] as const

const services = Array.from({ length: 57 }, (_, i) => ({
  name: `service-${String(i + 1).padStart(2, '0')}`,
  region: REGIONS[i % REGIONS.length],
  status: STATUSES[(i * 7) % STATUSES.length],
  latency: 8 + ((i * 13) % 220),
}))

type Service = (typeof services)[number]

const sliceForPage = (page: number, rowsPerPage: number) =>
  rowsPerPage === -1 ? services : services.slice(page * rowsPerPage, (page + 1) * rowsPerPage)

const serviceRow = (row: Service) =>
  h(TableRow, { key: row.name, isHoverable: true }, () => [
    h(TableCell, null, () => row.name),
    h(TableCell, null, () => row.region),
    h(TableCell, null, () => row.status),
    h(TableCell, { align: 'right' }, () => row.latency),
  ])

const headRow = () =>
  h(TableRow, null, () => [
    h(TableCell, null, () => 'Service'),
    h(TableCell, null, () => 'Region'),
    h(TableCell, null, () => 'Status'),
    h(TableCell, { align: 'right' }, () => 'Latency (ms)'),
  ])

// The body slices the 57-row dataset by the page/rowsPerPage controls, so
// paging through the args shows real data changing.
export const Default: Story = {
  args: { count: services.length },
  render: (args) => ({
    render: () => {
      const { rowsPerPageLabel, ...props } = args as {
        rowsPerPageLabel?: string
        count: number
        page: number
        rowsPerPage: number
      }
      return h(Table, { size: 'sm' }, () => [
        h(TableHead, null, headRow),
        h(TableBody, null, () => sliceForPage(props.page, props.rowsPerPage).map(serviceRow)),
        h(TableFooter, null, () =>
          h(TableRow, null, () =>
            h(
              TablePagination,
              props,
              rowsPerPageLabel === undefined
                ? undefined
                : { rowsPerPageLabel: () => rowsPerPageLabel }
            )
          )
        ),
      ])
    },
  }),
}

const PaginatedTable = defineComponent(
  () => {
    const pagination = useTablePagination({ defaultRowsPerPage: 10 })

    return () =>
      h(Table, { size: 'sm' }, () => [
        h(TableHead, null, headRow),
        h(TableBody, null, () =>
          h(
            TableControl,
            { data: services, pagination: pagination.value },
            { default: ({ row }: { row: unknown }) => serviceRow(row as Service) }
          )
        ),
        h(TableFooter, null, () =>
          h(TableRow, null, () =>
            h(TablePagination, {
              count: services.length,
              ...pagination.value,
              shouldShowFirstButton: true,
              shouldShowLastButton: true,
            })
          )
        ),
      ])
  },
  { name: 'PaginatedTable' }
)

export const InAFullTable: Story = {
  render: () => ({ render: () => h(PaginatedTable) }),
}

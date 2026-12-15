import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h, type PropType } from 'vue'
import { storyComponent } from '../testing/stories/renderExample'
import { Table } from './Table'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'
import { TableFooter } from './TableFooter'
import { TableRow } from './TableRow'
import { TableCell } from './TableCell'
import { TableSortLabel } from './TableSortLabel'
import { TablePagination } from './TablePagination'
import { useTableSort, type TableSortMap } from './useTableSort'
import { useTablePagination } from './useTablePagination'
import { TableControl } from './TableControl'

interface Service {
  name: string
  region: string
  latency: number
}

const REGIONS = ['fra1', 'iad1', 'sfo1', 'sin1'] as const

const services: Service[] = Array.from({ length: 23 }, (_, i) => ({
  name: `service-${String(i + 1).padStart(2, '0')}`,
  region: REGIONS[i % REGIONS.length],
  latency: 8 + ((i * 13) % 220),
}))

const meta: Meta = {
  title: 'Theme/Table/TableControl',
  component: storyComponent(TableControl),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: ['data'],
    },
  },
  args: {
    data: services,
  },
  argTypes: {
    data: {
      control: 'object',
      description: 'The full dataset - `TableControl` derives the visible rows from it.',
      table: { category: 'Content' },
    },
  },
}

export default meta
type Story = StoryObj

// Sortable Service/Region/Latency header - shared by both stories below.
const serviceSortHead = (sort: TableSortMap<'name' | 'latency'>) =>
  h(TableHead, null, () =>
    h(TableRow, null, () => [
      h(TableCell, { sortDirection: sort.name.isActive ? sort.name.direction : undefined }, () =>
        h(TableSortLabel, { ...sort.name }, () => 'Service')
      ),
      h(TableCell, null, () => 'Region'),
      h(
        TableCell,
        {
          align: 'right',
          sortDirection: sort.latency.isActive ? sort.latency.direction : undefined,
        },
        () => h(TableSortLabel, { ...sort.latency }, () => 'Latency (ms)')
      ),
    ])
  )

// The default slot of `TableControl` draws one row, given `{ row, index }`.
const serviceRow = ({ row }: { row: unknown }) => {
  const { name, region, latency } = row as Service
  return h(TableRow, { key: name, isHoverable: true }, () => [
    h(TableCell, null, () => name),
    h(TableCell, null, () => region),
    h(TableCell, { align: 'right' }, () => latency),
  ])
}

const SortedAndPaginated = defineComponent(
  (props: { data: Service[] }) => {
    const sort = useTableSort(['name', 'latency'])
    const pagination = useTablePagination({ defaultRowsPerPage: 5 })

    return () =>
      h(Table, { size: 'sm', shouldHideSortIcon: false }, () => [
        serviceSortHead(sort.value),
        h(TableBody, null, () =>
          h(
            TableControl,
            { data: props.data, sort: sort.value, pagination: pagination.value },
            { default: serviceRow }
          )
        ),
        h(TableFooter, null, () =>
          h(TableRow, null, () =>
            h(TablePagination, {
              count: props.data.length,
              ...pagination.value,
              rowsPerPageOptions: [5, 10, { label: 'All', value: -1 }],
            })
          )
        ),
      ])
  },
  {
    name: 'SortedAndPaginated',
    props: { data: { type: Array as PropType<Service[]>, required: true } },
  }
)

export const Default: Story = {
  render: (args) => ({
    render: () => h(SortedAndPaginated, { data: [...(args as { data: Service[] }).data] }),
  }),
}

const SortOnly = defineComponent(
  (props: { data: Service[] }) => {
    const sort = useTableSort(['name', 'latency'])

    return () =>
      h(Table, { size: 'sm', shouldHideSortIcon: false }, () => [
        serviceSortHead(sort.value),
        h(TableBody, null, () =>
          h(
            TableControl,
            { data: props.data.slice(0, 6), sort: sort.value },
            { default: serviceRow }
          )
        ),
      ])
  },
  { name: 'SortOnly', props: { data: { type: Array as PropType<Service[]>, required: true } } }
)

export const SortOnlyTable: Story = {
  render: (args) => ({
    render: () => h(SortOnly, { data: [...(args as { data: Service[] }).data] }),
  }),
}

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h, type VNodeChild } from 'vue'
import { tableSortLabelCatalog } from '@gild-ui/core/catalog/entries'
import { tableSortLabelArgTypes, tableSortLabelControls } from '@gild-ui/shared/stories/Table'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { threeCellRow } from '../testing/stories/tableStories'
import { Table } from './Table'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'
import { TableRow } from './TableRow'
import { TableCell } from './TableCell'
import { TableControl } from './TableControl'
import { useTableSort, type TableSortEntry } from './useTableSort'
import { TableSortLabel } from './TableSortLabel'

const meta: Meta = {
  title: 'Theme/Table/TableSortLabel',
  component: storyComponent(TableSortLabel),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableSortLabelControls },
  },
  args: exampleArgs(tableSortLabelCatalog.example),
  argTypes: {
    ...tableSortLabelArgTypes,
    children: {
      ...tableSortLabelArgTypes.children,
      description: 'Label contents - the default slot; the arrow is appended automatically.',
    },
  },
}

export default meta
type Story = StoryObj

// A head cell holding a sort label.
const sortLabelCell = (cellProps: { align: 'right' } | null, props: object, label: VNodeChild) =>
  h(TableCell, cellProps, () => h(TableSortLabel, props, () => label))

// Controls apply to every sort label so the effect is visible across the header.
export const Default: Story = {
  render: (args) => ({
    render: () => {
      const { children, ...props }: Record<string, unknown> = args
      return h(Table, null, () => [
        h(TableHead, null, () =>
          h(TableRow, null, () => [
            sortLabelCell(null, props, children as VNodeChild),
            sortLabelCell(null, props, 'Region'),
            sortLabelCell({ align: 'right' }, props, 'Latency (ms)'),
          ])
        ),
        h(TableBody, null, () =>
          rows.map((row) =>
            threeCellRow({ key: row.name, isHoverable: true }, [row.name, 'fra1', row.latency])
          )
        ),
      ])
    },
  }),
}

const rows = [
  { name: 'web', latency: 42 },
  { name: 'api', latency: 87 },
  { name: 'worker', latency: 213 },
]

type Row = (typeof rows)[number]

// A head cell that sorts by its column.
const sortHeadCell = (cellProps: { align: 'right' } | null, state: TableSortEntry, label: string) =>
  h(TableCell, { ...cellProps, sortDirection: state.isActive ? state.direction : undefined }, () =>
    h(TableSortLabel, { ...state }, () => label)
  )

// The default slot of `TableControl` draws one row, given `{ row, index }`.
const sortedRow = ({ row }: { row: unknown }) => {
  const { name: service, latency: ms } = row as Row
  return h(TableRow, { key: service, isHoverable: true }, () => [
    h(TableCell, null, () => service),
    h(TableCell, { align: 'right' }, () => ms),
  ])
}

const SortableTable = defineComponent(
  () => {
    const sort = useTableSort(['name', 'latency'])

    return () => {
      const { name, latency } = sort.value
      return h(Table, { shouldHideSortIcon: false }, () => [
        h(TableHead, null, () =>
          h(TableRow, null, () => [
            sortHeadCell(null, name, 'Service'),
            sortHeadCell({ align: 'right' }, latency, 'Latency (ms)'),
          ])
        ),
        h(TableBody, null, () =>
          h(TableControl, { data: rows, sort: sort.value }, { default: sortedRow })
        ),
      ])
    }
  },
  { name: 'SortableTable' }
)

export const SortableColumns: Story = {
  render: () => ({ render: () => h(SortableTable) }),
}

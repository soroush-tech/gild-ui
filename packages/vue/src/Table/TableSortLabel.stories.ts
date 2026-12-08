import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h, type VNodeChild } from 'vue'
import { tableSortLabelCatalog } from '@gild-ui/core/catalog/entries'
import { p, m } from '../testing/stories/storiesArgs'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Table } from './Table'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'
import { TableRow } from './TableRow'
import { TableCell } from './TableCell'
import { TableControl } from './TableControl'
import { useTableSort } from './useTableSort'
import { TableSortLabel } from './TableSortLabel'

const meta: Meta = {
  title: 'Theme/Table/TableSortLabel',
  component: storyComponent(TableSortLabel),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: ['children', 'isActive', 'direction', 'shouldHideSortIcon', 'iconName', 'p', 'm'],
    },
  },
  args: exampleArgs(tableSortLabelCatalog.example),
  argTypes: {
    children: {
      control: 'text',
      description: 'Label contents - the default slot; the arrow is appended automatically.',
      table: { category: 'Content' },
    },
    isActive: {
      control: 'boolean',
      description: 'Active styling for the currently-sorted column.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    direction: {
      control: { type: 'select' },
      options: ['asc', 'desc'],
      description: 'Current sort direction - rotates the arrow.',
      table: { category: 'Behavior', defaultValue: { summary: 'asc' } },
    },
    shouldHideSortIcon: {
      control: 'boolean',
      description:
        'Hides the inactive sort icon, revealing it on hover/focus. Set `false` to keep it always visible (dimmed). Inherited from the enclosing `Table` via `TableContext`.',
      table: { category: 'Behavior', defaultValue: { summary: 'true' } },
    },
    iconName: {
      control: 'text',
      description: 'Sort arrow icon from the Icon registry.',
      table: { category: 'Visual', defaultValue: { summary: 'arrow_upward' } },
    },
    p,
    m,
  },
}

export default meta
type Story = StoryObj

// Controls apply to every sort label so the effect is visible across the header.
export const Default: Story = {
  render: (args) => ({
    render: () => {
      const { children, ...props }: Record<string, unknown> = args
      return h(Table, null, () => [
        h(TableHead, null, () =>
          h(TableRow, null, () => [
            h(TableCell, null, () => h(TableSortLabel, props, () => children as VNodeChild)),
            h(TableCell, null, () => h(TableSortLabel, props, () => 'Region')),
            h(TableCell, { align: 'right' }, () => h(TableSortLabel, props, () => 'Latency (ms)')),
          ])
        ),
        h(TableBody, null, () =>
          rows.map((row) =>
            h(TableRow, { key: row.name, isHoverable: true }, () => [
              h(TableCell, null, () => row.name),
              h(TableCell, null, () => 'fra1'),
              h(TableCell, { align: 'right' }, () => row.latency),
            ])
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

const SortableTable = defineComponent(
  () => {
    const sort = useTableSort(['name', 'latency'])

    return () => {
      const { name, latency } = sort.value
      return h(Table, { shouldHideSortIcon: false }, () => [
        h(TableHead, null, () =>
          h(TableRow, null, () => [
            h(TableCell, { sortDirection: name.isActive ? name.direction : undefined }, () =>
              h(TableSortLabel, { ...name }, () => 'Service')
            ),
            h(
              TableCell,
              { align: 'right', sortDirection: latency.isActive ? latency.direction : undefined },
              () => h(TableSortLabel, { ...latency }, () => 'Latency (ms)')
            ),
          ])
        ),
        h(TableBody, null, () =>
          h(
            TableControl,
            { data: rows, sort: sort.value },
            {
              default: ({ row }: { row: unknown }) => {
                const { name: service, latency: ms } = row as Row
                return h(TableRow, { key: service, isHoverable: true }, () => [
                  h(TableCell, null, () => service),
                  h(TableCell, { align: 'right' }, () => ms),
                ])
              },
            }
          )
        ),
      ])
    }
  },
  { name: 'SortableTable' }
)

export const SortableColumns: Story = {
  render: () => ({ render: () => h(SortableTable) }),
}

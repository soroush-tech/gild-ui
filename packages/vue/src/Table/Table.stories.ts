import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h } from 'vue'
import {
  m,
  p,
  bg,
  width,
  height,
  minWidth,
  minHeight,
  maxWidth,
  maxHeight,
  display,
  border,
  borderWidth,
  borderStyle,
  borderColor,
  borderRadius,
} from '../testing/stories/storiesArgs'
import {
  tableSizeTokens,
  tableCellPaddingTokens,
  buttonColorTokens,
} from '../testing/stories/storiesOptions'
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
import { useTableSelection } from './useTableSelection'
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
          h(
            TableControl,
            { data: deployments, sort: sort.value },
            {
              default: ({ row }: { row: unknown }) => {
                const { service, region, status, latency } = row as Deployment
                return h(TableRow, { key: service, isHoverable: true }, () => [
                  h(TableCell, null, () => service),
                  h(TableCell, null, () => region),
                  h(TableCell, null, () => status),
                  h(TableCell, { align: 'right' }, () => latency),
                ])
              },
            }
          )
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
    controls: {
      include: [
        // component
        'size',
        'cellPadding',
        'hasStickyHeader',
        'shouldHideSortIcon',
        'hasEllipsis',
        'align',
        // color
        'color',
        'bg',
        // space
        'p',
        'm',
        // layout
        'width',
        'height',
        'minWidth',
        'minHeight',
        'maxWidth',
        'maxHeight',
        'display',
        // border
        'border',
        'borderWidth',
        'borderStyle',
        'borderColor',
        'borderRadius',
      ],
    },
  },
  argTypes: {
    align: {
      control: { type: 'select' },
      options: ['left', 'right', 'center', 'justify'],
      description:
        'Default text alignment for every cell - cells with `align="inherit"` follow it.',
      table: { category: 'Layout' },
    },
    size: {
      control: { type: 'select' },
      options: tableSizeTokens,
      description: 'Cell density - broadcast to descendant `TableCell`s via `TableContext`.',
      table: { category: 'Layout', defaultValue: { summary: 'md' } },
    },
    cellPadding: {
      control: { type: 'select' },
      options: tableCellPaddingTokens,
      description: 'Cell padding mode - `none` zeroes cell padding.',
      table: { category: 'Layout', defaultValue: { summary: 'normal' } },
    },
    hasStickyHeader: {
      control: 'boolean',
      description:
        'Makes header cells stick to the top of a scrolling `TableContainer` with a bounded height.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    shouldHideSortIcon: {
      control: 'boolean',
      description:
        'Hides inactive sort icons (revealed on hover/focus) - broadcast to `TableSortLabel`s via `TableContext`. Set `false` to keep them always visible (dimmed).',
      table: { category: 'Behavior', defaultValue: { summary: 'true' } },
    },
    hasEllipsis: {
      control: 'boolean',
      description:
        'Truncates overflowing cell text with an ellipsis - broadcast to `TableCell`s via `TableContext`. Cells need a constrained width for the truncation to kick in.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description:
        "Palette color for descendant rows' hover/selected shading - broadcast to `TableRow`s via `TableContext`; a row's own `color` wins.",
      table: { category: 'Visual' },
    },
    bg,
    p,
    m,
    width,
    height,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
    display,
    border,
    borderWidth,
    borderStyle,
    borderColor,
    borderRadius,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => ({ render: () => h(DeploymentsTable, args) }),
}

export const Composed: Story = {
  render: (args) => ({
    render: () =>
      h(
        TableContainer,
        { maxHeight: '320px', borderColor: 'light', borderWidth: 'thin', borderStyle: 'solid' },
        () =>
          h(DeploymentsTable, { hasStickyHeader: true, ...args }, () =>
            h(TableFooter, null, () =>
              h(TableRow, null, () => [
                h(TableCell, { colspan: 3 }, () => 'Total services'),
                h(TableCell, { align: 'right' }, () => deployments.length),
              ])
            )
          )
      ),
  }),
}

export const Dense: Story = {
  render: () => ({ render: () => h(DeploymentsTable, { size: 'sm', bg: 'paper' }) }),
}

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
            h(TableCell, null, () =>
              h(Checkbox, {
                size: 'sm',
                color: 'primary',
                ...selection.value.all,
                'aria-label': 'Select all deployments',
              })
            ),
            ...serviceHeadCells(sort.value),
          ])
        ),
        h(TableBody, null, () =>
          h(
            TableControl,
            { data: deployments, sort: sort.value, pagination: pagination.value },
            {
              default: ({ row }: { row: unknown }) => {
                const { service, region, status, latency } = row as Deployment
                return h(
                  TableRow,
                  {
                    key: service,
                    isHoverable: true,
                    isSelected: selection.value.isSelected(service),
                  },
                  () => [
                    h(TableCell, null, () =>
                      h(Checkbox, {
                        size: 'sm',
                        color: 'primary',
                        ...selection.value.row(service),
                        'aria-label': `Select ${service}`,
                      })
                    ),
                    h(TableCell, null, () => service),
                    h(TableCell, null, () => region),
                    h(TableCell, null, () => status),
                    h(TableCell, { align: 'right' }, () => latency),
                  ]
                )
              },
            }
          )
        ),
        h(TableFooter, null, () =>
          h(TableRow, null, () => [
            h(TableCell, { colspan: 2 }, () =>
              h(
                Typography,
                { variant: 'caption', color: 'secondary', as: 'span' },
                () => `${selection.value.selected.length} of ${deployments.length} selected`
              )
            ),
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

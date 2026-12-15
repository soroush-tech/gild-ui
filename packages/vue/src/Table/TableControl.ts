import { defineComponent, type SlotsType, type VNodeChild } from 'vue'
import { tableVisibleRows } from '@gild-ui/shared/styles/TableControl'
import type { TableControlOwnProps } from '@gild-ui/shared/props/TableControl'
import { declare } from '../props'

/** The props of `TableControl`: the data and what orders and slices it. */
export type TableControlProps<T = unknown, K extends string = string> = TableControlOwnProps<T, K>

/** What the default slot of `TableControl` is given for each visible row. */
export interface TableControlSlotProps<T = unknown> {
  row: T
  index: number
}

/** The slots of the `TableControl` component: the default slot draws one row. */
export interface TableControlSlots<T = unknown> {
  default?: (props: TableControlSlotProps<T>) => VNodeChild
}

/**
 * Renders the visible rows of a dataset inside `TableBody` - sorted by the active `useTableSort`
 * column and sliced by the `useTablePagination` state - with its default slot, given `{ row, index }`
 * for each. Renders the rows directly (no wrapper element), so they are valid `<tr>` children of
 * `<tbody>`. Both `sort` and `pagination` are optional.
 */
export const TableControl = defineComponent<
  TableControlProps,
  Record<never, never>,
  string,
  SlotsType<TableControlSlots>
>(
  (props, { slots }) =>
    () =>
      tableVisibleRows(props.data, props.sort, props.pagination, props.sortFunction).map(
        (row, index) => slots.default?.({ row, index })
      ),
  {
    name: 'TableControl',
    props: { data: null, ...declare('sort', 'pagination', 'sortFunction') },
    slots: {},
  }
)

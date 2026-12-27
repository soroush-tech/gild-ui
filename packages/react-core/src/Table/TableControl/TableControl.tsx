'use client'

import { useMemo, type ReactNode } from 'react'
import { tableVisibleRows } from '@gild-ui/shared/styles/TableControl'
import type { TableControlOwnProps } from '@gild-ui/shared/props/TableControl'

export interface TableControlProps<T, K extends string = string> extends TableControlOwnProps<
  T,
  K
> {
  /** Row renderer - invoked for each visible row. */
  children: (row: T, index: number) => ReactNode
}

/**
 * Renders the visible rows of a dataset inside `TableBody` - sorted by the
 * active `useTableSort` column and sliced by the `useTablePagination` state.
 * Emits the rows directly (no wrapper element), so its output are valid
 * `<tr>` children of `<tbody>`. Both `sort` and `pagination` are optional.
 */
export function TableControl<T, K extends string = string>({
  data,
  sort,
  pagination,
  sortFunction,
  children,
}: Readonly<TableControlProps<T, K>>) {
  const rows = useMemo(
    () => tableVisibleRows(data, sort, pagination, sortFunction),
    [data, sort, pagination, sortFunction]
  )

  return <>{rows.map(children)}</>
}

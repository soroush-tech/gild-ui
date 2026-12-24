'use client'

import { useCallback, useState } from 'react'
import type {
  TablePaginationState,
  UseTablePaginationOptions,
} from '@gild-ui/shared/props/TableControl'

export type {
  TablePaginationState,
  UseTablePaginationOptions,
} from '@gild-ui/shared/props/TableControl'

/**
 * Pagination state for tables.
 *
 * ```tsx
 * const pagination = useTablePagination({ defaultRowsPerPage: 10 })
 * <TablePagination count={data.length} {...pagination} />
 * <TableControl data={data} pagination={pagination}>{(row) => ...}</TableControl>
 * ```
 */
export function useTablePagination({
  defaultPage = 0,
  defaultRowsPerPage = 10,
}: UseTablePaginationOptions = {}): TablePaginationState {
  const [page, setPage] = useState(defaultPage)
  const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage)

  const onPageChange = useCallback((nextPage: number) => setPage(nextPage), [])
  const onRowsPerPageChange = useCallback((nextRowsPerPage: number) => {
    setRowsPerPage(nextRowsPerPage)
    setPage(0)
  }, [])

  return { page, rowsPerPage, onPageChange, onRowsPerPageChange }
}

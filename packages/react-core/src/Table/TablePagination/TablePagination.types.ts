import type { ElementType, ReactNode } from 'react'
import type { TableCellProps } from '../TableCell/TableCell.types'
import type {
  TablePaginationDisplayedRowsInfo,
  TablePaginationOwnProps,
} from '@gild-ui/shared/props/TablePagination'

export type {
  TablePaginationDisplayedRowsInfo,
  TablePaginationOwnerState,
  TablePaginationSlot,
  TablePaginationThemeConfig,
} from '@gild-ui/shared/props/TablePagination'

export interface TablePaginationProps
  extends
    Omit<TableCellProps, 'children' | 'variant' | 'align' | 'sortDirection'>,
    TablePaginationOwnProps {
  /** Fired with the target zero-based page. */
  onPageChange: (page: number) => void
  /** Fired with the new rows-per-page value. */
  onRowsPerPageChange?: (rowsPerPage: number) => void
  /** Label for the rows-per-page selector. Default: `'Rows per page:'`. */
  rowsPerPageLabel?: ReactNode
  /** Renders the displayed-rows range. A sensible default (`1-10 of 57`) is provided. */
  displayedRowsLabel?: (info: TablePaginationDisplayedRowsInfo) => ReactNode
  as?: ElementType
}

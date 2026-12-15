import type { VNodeChild } from 'vue'
import type {
  TablePaginationDisplayedRowsInfo,
  TablePaginationOwnProps,
} from '@gild-ui/shared/props/TablePagination'
import type { Slot } from '../props'
import type { TableCellProps } from './TableCell.types'

export type {
  TablePaginationDisplayedRowsInfo,
  TablePaginationOwnerState,
  TablePaginationSlot,
  TablePaginationThemeConfig,
} from '@gild-ui/shared/props/TablePagination'

/**
 * The props of `TablePagination`: its own props and a `TableCell`'s (it is the footer cell), and
 * `displayedRowsLabel`, which returns a Vue node. The web's `onPageChange` and `onRowsPerPageChange`
 * are emits, with `v-model:page` and `v-model:rowsPerPage`; `rowsPerPageLabel` is a slot.
 */
export type TablePaginationProps = Omit<TableCellProps, 'variant' | 'align' | 'sortDirection'> &
  TablePaginationOwnProps & {
    /** Renders the displayed-rows range. A sensible default (`1-10 of 57`) is provided. */
    displayedRowsLabel?: (info: TablePaginationDisplayedRowsInfo) => VNodeChild
  }

/**
 * What a `TablePagination` emits: `pageChange` with the target zero-based page and
 * `rowsPerPageChange` with the new size, as `onPageChange` and `onRowsPerPageChange` of React, and
 * `update:page` and `update:rowsPerPage` for `v-model`.
 */
export type TablePaginationEmits = {
  pageChange: (page: number) => true
  rowsPerPageChange: (rowsPerPage: number) => true
  'update:page': (page: number) => true
  'update:rowsPerPage': (rowsPerPage: number) => true
}

/** The slots of the `TablePagination` component: the label of the rows-per-page selector. */
export interface TablePaginationSlots {
  /** Label for the rows-per-page selector. Default: `'Rows per page:'`. */
  rowsPerPageLabel?: Slot
}

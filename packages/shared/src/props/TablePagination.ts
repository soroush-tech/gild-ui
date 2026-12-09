import type { ComponentConfig } from '../theme/themes'
import type { TablePaginationActionType, TablePagingProps } from './TablePaginationActions'

export type { TablePaginationActionType } from './TablePaginationActions'

/** What the displayed-rows label is given: the range shown, the total and the page. */
export interface TablePaginationDisplayedRowsInfo {
  from: number
  to: number
  count: number
  page: number
}

/**
 * TablePagination's own props: the paging, the selector and the buttons. It is a cell: each platform
 * adds `TableCell`'s props, how a page and a size are chosen (`onPageChange` and `onRowsPerPageChange`
 * of React, emits and `v-model` of Vue) and its labels in the platform's form.
 */
export interface TablePaginationOwnProps extends TablePagingProps {
  /** Options for the rows-per-page selector. Fewer than two options hides it. */
  rowsPerPageOptions?: Array<number | { label: string; value: number }>
  /** Disables all controls. Default: `false`. */
  disabled?: boolean
  shouldShowFirstButton?: boolean
  shouldShowLastButton?: boolean
  /** Accessible name per nav button. A sensible default is provided. */
  getItemAriaLabel?: (type: TablePaginationActionType) => string
}

/** The resolved props TablePagination's styled elements receive - what `ownerState` exposes. */
export type TablePaginationOwnerState = Record<string, unknown>

/** The slots of TablePagination a theme can style with `styleOverrides`. */
export type TablePaginationSlot = 'root'

/** What `theme.components.TablePagination` takes. */
export type TablePaginationThemeConfig = ComponentConfig<
  TablePaginationOwnerState,
  TablePaginationSlot
>

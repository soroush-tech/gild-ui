import type { NativeSelectOption } from '../props/NativeSelect'
import type {
  TablePaginationActionType,
  TablePaginationDisplayedRowsInfo,
} from '../props/TablePagination'

// The paging maths of `TablePagination` and `TablePaginationActions`, their default labels and their
// styles, for every platform.

/** What the paging of a table is. */
interface Paging {
  /** Total number of rows; `-1` = unknown. */
  count: number
  /** Zero-based current page. */
  page: number
  /** Rows per page; `-1` = all rows. */
  rowsPerPage: number
}

/** The choices of the rows-per-page selector when none are given. */
export const TABLE_ROWS_PER_PAGE_OPTIONS = [10, 25, 50, 100]

/** The visible label of the rows-per-page selector when none is given. */
export const TABLE_ROWS_PER_PAGE_LABEL = 'Rows per page:'

/** The accessible name of the rows-per-page selector. */
export const TABLE_ROWS_PER_PAGE_ARIA_LABEL = 'Rows per page'

/** The column span of the pagination cell when none is given: every column of the row. */
export const TABLE_PAGINATION_COL_SPAN = 1000

/** The default displayed-rows label: `1-10 of 57`, or `of more than 10` when the count is unknown. */
export const defaultTableDisplayedRowsLabel = ({
  from,
  to,
  count,
}: TablePaginationDisplayedRowsInfo): string => {
  const countLabel = count !== -1 ? count : `more than ${to}`
  return `${from}-${to} of ${countLabel}`
}

/** The default accessible name of a nav button: `Go to next page`. */
export const defaultTablePaginationItemAriaLabel = (type: TablePaginationActionType): string =>
  `Go to ${type} page`

/** The options of the selector as `NativeSelect` takes them: a number is its own label. */
export const tableRowsPerPageOptions = (
  options: ReadonlyArray<number | { label: string; value: number }>
): NativeSelectOption[] =>
  options.map((option) =>
    typeof option === 'number' ? { label: String(option), value: option } : option
  )

/** Fewer than two options makes the selector pointless - it is hidden. */
export const hasTableRowsPerPageSelector = (options: readonly unknown[]): boolean =>
  options.length >= 2

/** The option after the current one, the first after the last: how a phone cycles the choices. */
export const nextTableRowsPerPage = (
  options: readonly NativeSelectOption[],
  rowsPerPage: number
): number => {
  const at = options.findIndex((option) => Number(option.value) === rowsPerPage)
  return Number(options[(at + 1) % options.length].value)
}

/** The rows the page shows, one-based: `from` and `to`, with the count and the page. */
export const tableDisplayedRows = ({
  count,
  page,
  rowsPerPage,
}: Paging): TablePaginationDisplayedRowsInfo => {
  const from = count === 0 ? 0 : page * rowsPerPage + 1
  const boundedTo =
    count === -1 ? (page + 1) * rowsPerPage : Math.min(count, (page + 1) * rowsPerPage)
  const to = rowsPerPage === -1 ? count : boundedTo
  return { from, to, count, page }
}

/**
 * The last page and which buttons are off. `rowsPerPage` -1 shows every row on one page; `count` -1
 * means the last page is unknown, so next stays on and last is off.
 */
export const tablePaginationActionsState = ({
  count,
  page,
  rowsPerPage,
  disabled = false,
}: Paging & { disabled?: boolean }) => {
  const lastPage = rowsPerPage === -1 ? 0 : Math.max(0, Math.ceil(count / rowsPerPage) - 1)
  return {
    lastPage,
    isBackwardDisabled: disabled || page <= 0,
    isNextDisabled: disabled || (count !== -1 && page >= lastPage),
    isLastDisabled: disabled || count === -1 || page >= lastPage,
  }
}

/** The styles of the toolbar of the pagination cell: its parts in a row at the end, wrapping. */
export const tablePaginationToolbarStyles = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  flexWrap: 'wrap',
  gap: '1rem',
} as const

/** The styles of the cluster of nav buttons. */
export const tablePaginationActionsStyles = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.25rem',
  flexShrink: 0,
} as const

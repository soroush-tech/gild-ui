import type { TableSortLabelDirection } from './TableSortLabel'

// The data side of a table - sorting, selecting and paging rows - in the shapes each platform's hooks
// (React) or composables (Vue) return. The functions in them are plain callbacks, so the shapes spread
// onto the components of every platform.

/** One column's sort state - spreads directly onto `TableSortLabel`. */
export interface TableSortEntry {
  isActive: boolean
  direction: TableSortLabelDirection
  /** Activates the column and flips its stored direction. */
  onClick: () => void
}

export type TableSortMap<K extends string = string> = Record<K, TableSortEntry>

export interface UseTablePaginationOptions {
  /** Initial zero-based page. Default: `0`. */
  defaultPage?: number
  /** Initial rows per page; `-1` shows all rows. Default: `10`. */
  defaultRowsPerPage?: number
}

/** Paging state - property names mirror `TablePagination`'s props so it spreads in one go. */
export interface TablePaginationState {
  page: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  /** Changing the page size resets to the first page. */
  onRowsPerPageChange: (rowsPerPage: number) => void
}

/** Header select-all state - spreads directly onto `Checkbox`. */
export interface TableSelectionAllProps {
  checked: boolean
  indeterminate: boolean
  /** All selected → clears; otherwise selects every key. */
  onChange: () => void
}

/** One row's selection state - spreads directly onto `Checkbox`. */
export interface TableSelectionRowProps {
  checked: boolean
  /** Toggles this key in and out of the selection. */
  onChange: () => void
}

export interface TableSelection<K extends string | number> {
  /** Currently selected keys. */
  selected: K[]
  isSelected: (key: K) => boolean
  /** Spread onto the header select-all `Checkbox`. */
  all: TableSelectionAllProps
  /** Spread onto a row's `Checkbox`. */
  row: (key: K) => TableSelectionRowProps
  clear: () => void
}

/**
 * TableControl's own props: the data and what orders and slices it. Each platform adds how a row is
 * drawn (a function child of React, the default scoped slot of Vue).
 */
export interface TableControlOwnProps<T, K extends string = string> {
  /** The full dataset - `TableControl` derives the visible rows from it. */
  data: readonly T[]
  /** Sort map from `useTableSort` - the active entry drives the ordering. */
  sort?: TableSortMap<K>
  /** Paging state from `useTablePagination` - drives the visible slice. */
  pagination?: Pick<TablePaginationState, 'page' | 'rowsPerPage'>
  /**
   * Custom sort - overrides the default string/number comparison. Receives the
   * active column key, so different columns can use different logic:
   * `(a, b, orderBy) => orderBy === 'name' ? a.name.localeCompare(b.name) : a[orderBy] - b[orderBy]`
   */
  sortFunction?: (a: T, b: T, orderBy: K) => number
}

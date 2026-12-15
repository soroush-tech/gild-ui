import type {
  TablePaginationState,
  TableSelection,
  TableSortEntry,
  TableSortMap,
} from '../props/TableControl'
import type { TableSortLabelDirection } from '../props/TableSortLabel'

// The data side of a table - the cycle of a sort, the selection of rows, the visible slice - as plain
// functions over plain values; each platform keeps the state (React's hooks, Vue's refs) and calls them.

/** A click on a column flips its stored direction: `asc` → `desc` → `asc`. */
export const nextTableSortDirection = (
  direction: TableSortLabelDirection
): TableSortLabelDirection => (direction === 'asc' ? 'desc' : 'asc')

/** Every column starts ascending. */
export const initialTableSortDirections = <K extends string>(
  keys: readonly K[]
): Record<K, TableSortLabelDirection> =>
  Object.fromEntries(keys.map((key) => [key, 'asc'])) as Record<K, TableSortLabelDirection>

/**
 * The sort map of the columns: each entry's state, and an `onClick` that calls `choose` with the column
 * and the direction it turns to - the platform activates the column and stores the direction.
 */
export const tableSortMap = <K extends string>(
  directions: Record<K, TableSortLabelDirection>,
  activeKey: K | null,
  choose: (key: K, direction: TableSortLabelDirection) => void
): TableSortMap<K> => {
  const entries = (Object.keys(directions) as K[]).map((key): [K, TableSortEntry] => [
    key,
    {
      isActive: activeKey === key,
      direction: directions[key],
      onClick: () => choose(key, nextTableSortDirection(directions[key])),
    },
  ])
  return Object.fromEntries(entries) as TableSortMap<K>
}

/** Ascending comparison of two rows by a column; the sign is flipped for `desc`. */
export const defaultTableSortFunction = <T>(a: T, b: T, orderBy: string): number => {
  const first = (a as Record<string, unknown>)[orderBy] as string | number
  const second = (b as Record<string, unknown>)[orderBy] as string | number
  if (first < second) return -1
  if (first > second) return 1
  return 0
}

/**
 * The rows a table shows: the data sorted by the active column of `sort`, then the page of
 * `pagination` - clamped, so a shrinking dataset never strands the view on an empty page. Both are
 * optional; the data is never changed.
 */
export const tableVisibleRows = <T, K extends string = string>(
  data: readonly T[],
  sort?: TableSortMap<K>,
  pagination?: Pick<TablePaginationState, 'page' | 'rowsPerPage'>,
  sortFunction: (a: T, b: T, orderBy: K) => number = defaultTableSortFunction
): T[] => {
  let visible = [...data]
  const active =
    sort && (Object.entries(sort) as [K, TableSortEntry][]).find(([, entry]) => entry.isActive)
  if (active) {
    const [orderBy, { direction }] = active
    const sign = direction === 'asc' ? 1 : -1
    visible.sort((a, b) => sign * sortFunction(a, b, orderBy))
  }
  if (pagination && pagination.rowsPerPage !== -1) {
    const { rowsPerPage } = pagination
    const lastPage = Math.max(0, Math.ceil(visible.length / rowsPerPage) - 1)
    const page = Math.min(Math.max(0, pagination.page), lastPage)
    visible = visible.slice(page * rowsPerPage, (page + 1) * rowsPerPage)
  }
  return visible
}

/** Flips one key in/out of the selection; the set gives an O(1) membership check. */
export const toggleTableKey = <K>(selected: K[], selectedSet: Set<K>, key: K): K[] =>
  selectedSet.has(key) ? selected.filter((item) => item !== key) : [...selected, key]

/**
 * The selection of rows by key: what is selected, the select-all state - computed against the full
 * `keys` list, so selected keys no longer present don't distort it - and what each checkbox does.
 * `update` stores the next selection (the platform's state) and tells the app.
 */
export const tableSelectionOf = <K extends string | number>(
  keys: readonly K[],
  selected: K[],
  update: (next: K[]) => void
): TableSelection<K> => {
  const selectedSet = new Set(selected)
  const isAllSelected = keys.length > 0 && keys.every((key) => selectedSet.has(key))
  const isSomeSelected = !isAllSelected && keys.some((key) => selectedSet.has(key))
  return {
    selected,
    isSelected: (key: K) => selectedSet.has(key),
    all: {
      checked: isAllSelected,
      indeterminate: isSomeSelected,
      onChange: () => update(isAllSelected ? [] : [...keys]),
    },
    row: (key: K) => ({
      checked: selectedSet.has(key),
      onChange: () => update(toggleTableKey(selected, selectedSet, key)),
    }),
    clear: () => update([]),
  }
}

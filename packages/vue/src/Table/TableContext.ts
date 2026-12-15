import type { ComputedRef, InjectionKey } from 'vue'
import type { TableContextValue, TableSection } from '@gild-ui/shared/props/Table'

export type { TableCellPadding, TableContextValue, TableSection } from '@gild-ui/shared/props/Table'

/**
 * Table-wide cell config provided by `Table` and injected by `TableCell`, `TableRow` and
 * `TableSortLabel` (explicit props win): the Vue form of the web's context, a computed value under
 * this key.
 */
export const TableContext: InjectionKey<ComputedRef<TableContextValue>> = Symbol('Table')

/**
 * The section a cell lives in, provided by `TableHead`, `TableBody` and `TableFooter`: it drives
 * `TableCell`'s th/td element.
 */
export const TableSectionContext: InjectionKey<TableSection> = Symbol('TableSection')

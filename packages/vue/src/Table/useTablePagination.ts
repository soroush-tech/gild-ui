import { computed, ref, type ComputedRef } from 'vue'
import type {
  TablePaginationState,
  UseTablePaginationOptions,
} from '@gild-ui/shared/props/TableControl'

export type {
  TablePaginationState,
  UseTablePaginationOptions,
} from '@gild-ui/shared/props/TableControl'

/**
 * Pagination state for tables, the Vue form of the web's hook: a computed ref of the state, whose
 * names mirror `TablePagination`'s props and listeners so it binds in one go. Call it in `setup`.
 *
 * ```vue
 * const pagination = useTablePagination({ defaultRowsPerPage: 10 })
 * <TablePagination :count="data.length" v-bind="pagination" />
 * <TableControl :data="data" :pagination="pagination" v-slot="{ row }">...</TableControl>
 * ```
 */
export function useTablePagination({
  defaultPage = 0,
  defaultRowsPerPage = 10,
}: UseTablePaginationOptions = {}): ComputedRef<TablePaginationState> {
  const page = ref(defaultPage)
  const rowsPerPage = ref(defaultRowsPerPage)
  const onPageChange = (nextPage: number) => {
    page.value = nextPage
  }
  // Changing the page size resets to the first page.
  const onRowsPerPageChange = (nextRowsPerPage: number) => {
    rowsPerPage.value = nextRowsPerPage
    page.value = 0
  }
  return computed(() => ({
    page: page.value,
    rowsPerPage: rowsPerPage.value,
    onPageChange,
    onRowsPerPageChange,
  }))
}

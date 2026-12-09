import { computed, ref, type ComputedRef, type Ref } from 'vue'
import { initialTableSortDirections, tableSortMap } from '@gild-ui/shared/styles/TableControl'
import type { TableSortMap } from '@gild-ui/shared/props/TableControl'
import type { TableSortLabelDirection } from '@gild-ui/shared/props/TableSortLabel'

export type { TableSortEntry, TableSortMap } from '@gild-ui/shared/props/TableControl'

/**
 * Column-keyed sort state for sortable tables, the Vue form of the web's hook: a computed ref of the
 * map. Each column remembers its own direction (initially `'asc'`); clicking a column activates it AND
 * flips its stored direction - so the first click on a column sorts `'desc'`. `keys` is read once.
 * Call it in `setup`.
 *
 * ```vue
 * const sort = useTableSort(['name', 'latency'])
 * <TableSortLabel v-bind="sort.name">Service</TableSortLabel>
 * <TableControl :data="rows" :sort="sort" v-slot="{ row }">...</TableControl>
 * ```
 */
export function useTableSort<K extends string>(
  keys: readonly K[],
  onChange?: (key: K, direction: TableSortLabelDirection) => void
): ComputedRef<TableSortMap<K>> {
  const activeKey = ref(null) as Ref<K | null>
  const directions = ref(initialTableSortDirections(keys)) as Ref<
    Record<K, TableSortLabelDirection>
  >
  return computed(() =>
    tableSortMap(directions.value, activeKey.value, (key, direction) => {
      activeKey.value = key
      directions.value = { ...directions.value, [key]: direction }
      onChange?.(key, direction)
    })
  )
}

import { computed, ref, toValue, type ComputedRef, type MaybeRefOrGetter, type Ref } from 'vue'
import { tableSelectionOf } from '@gild-ui/shared/styles/TableControl'
import type { TableSelection } from '@gild-ui/shared/props/TableControl'

export type {
  TableSelection,
  TableSelectionAllProps,
  TableSelectionRowProps,
} from '@gild-ui/shared/props/TableControl'

/**
 * Key-based row selection that survives paging and re-sorting, the Vue form of the web's hook: a
 * computed ref of the selection. The selection is stored as row identities, and the
 * select-all/indeterminate state is computed against the full `keys` list (a ref, a getter or a value)
 * rather than the visible slice. Call it in `setup`.
 *
 * ```vue
 * const selection = useTableSelection(() => services.map((s) => s.service))
 * <Checkbox v-bind="selection.all" aria-label="Select all" />
 * <Checkbox v-bind="selection.row(row.service)" :aria-label="`Select ${row.service}`" />
 * <TableRow :is-selected="selection.isSelected(row.service)">...</TableRow>
 * ```
 */
export function useTableSelection<K extends string | number>(
  keys: MaybeRefOrGetter<readonly K[]>,
  onChange?: (selected: K[]) => void
): ComputedRef<TableSelection<K>> {
  const selected = ref([]) as Ref<K[]>
  return computed(() =>
    tableSelectionOf(toValue(keys), selected.value, (next) => {
      selected.value = next
      onChange?.(next)
    })
  )
}

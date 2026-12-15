import { computed, ref, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'
import { paginationRange, type PaginationRangeItem } from '@gild-ui/shared/styles/Pagination'
import type { PaginationRangeProps } from '@gild-ui/shared/props/Pagination'

export type { PaginationItemType } from '@gild-ui/shared/props/PaginationItem'

/** One renderable pagination item - `Pagination` maps these onto `PaginationItem`s. */
export interface UsePaginationItem extends PaginationRangeItem {
  onClick?: () => void
}

export interface UsePaginationProps extends PaginationRangeProps {
  /** Called with the target page (1-based). */
  onChange?: (page: number) => void
}

/**
 * Headless pagination model, the Vue form of the web's hook: the item list (nav buttons, page numbers,
 * ellipses) with selection, boundary disabling, and controlled or uncontrolled paging, as a computed
 * ref of the options (a ref, a getter or a value). Call it in `setup`.
 */
export function usePagination(options: MaybeRefOrGetter<UsePaginationProps>): {
  items: ComputedRef<UsePaginationItem[]>
} {
  const state = ref(toValue(options).defaultPage ?? 1)
  const items = computed(() => {
    const { page: pageProp, defaultPage: _defaultPage, onChange, ...range } = toValue(options)
    const choose = (value: number) => {
      if (pageProp === undefined) state.value = value
      onChange?.(value)
    }
    // An ellipsis goes nowhere: it has no page, and no `onClick`.
    return paginationRange({ ...range, page: pageProp ?? state.value }).map(
      (item): UsePaginationItem => {
        const { page: target } = item
        return target === null ? item : { ...item, onClick: () => choose(target) }
      }
    )
  })
  return { items }
}

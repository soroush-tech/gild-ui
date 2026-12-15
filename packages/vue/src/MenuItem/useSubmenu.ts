import { nextTick, ref, useId, type Ref } from 'vue'
import { getNextRow, getOwnRows, menuInwardKey, menuOutwardKey } from '@gild-ui/shared/dom/menu'
import { isRtl } from '@gild-ui/shared/dom/isRtl'

/**
 * A row's submenu, opened while the row or anything in its submenu has focus. The pointer moves focus
 * as it goes, so hovering a row opens its submenu and hovering a sibling closes it - the pointer and
 * the keys never disagree. Right goes in and Left comes back, swapped in a right-to-left page. Call it
 * in `setup`.
 */
export function useSubmenu(row: () => HTMLElement | null, isEnabled: () => boolean) {
  const isOpen = ref(false)
  const listId = useId()

  // Once the submenu is open, placed and shown: its first row takes the focus.
  const focusFirstRow = () =>
    nextTick(() => {
      const list = document.getElementById(listId) as HTMLElement
      getNextRow(getOwnRows(list), null, 'first', false)?.focus()
    })

  const handleRowFocus = () => {
    if (isEnabled()) isOpen.value = true
  }

  /** Keys on the row: the inward key, Enter or Space go into the submenu. `true` when handled. */
  const handleRowKeyDown = (event: KeyboardEvent) => {
    const inward = menuInwardKey(isRtl(event.currentTarget as HTMLElement))
    if (!isEnabled() || ![inward, 'Enter', ' '].includes(event.key)) return false
    event.preventDefault()
    event.stopPropagation()
    isOpen.value = true
    focusFirstRow()
    return true
  }

  /** Keys bubbling from the submenu: the outward key or Escape come back to the row. */
  const handleEntryKeyDown = (event: KeyboardEvent) => {
    const list = document.getElementById(listId)
    if ((event.target as HTMLElement).closest('[role="menu"]') !== list) return
    const outward = menuOutwardKey(isRtl(event.currentTarget as HTMLElement))
    if (event.key !== outward && event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    // Focusing the row would reopen the submenu; closing it after keeps it closed.
    row()?.focus()
    isOpen.value = false
  }

  /** Focus left the row and its submenu: the submenu closes. */
  const handleEntryFocusOut = (event: FocusEvent) => {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null))
      isOpen.value = false
  }

  return {
    isOpen: isOpen as Ref<boolean>,
    listId,
    handleRowFocus,
    handleRowKeyDown,
    handleEntryKeyDown,
    handleEntryFocusOut,
  }
}

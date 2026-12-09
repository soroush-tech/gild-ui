'use client'

import { useCallback, useId, useState } from 'react'

/** A row's submenu: whether it is open, the id of its list, and what opens and closes it. */
export interface UseSubmenuResult {
  isOpen: boolean
  listId: string
  open: () => void
  close: () => void
}

/**
 * The state of a row's submenu. A press of the row opens it, on both platforms; on the web the focus
 * opens it too (the pointer moves the focus as it goes, so hovering a row opens its submenu), and the
 * focus leaving the row and its submenu, or the outward key, closes it; on a phone its backdrop and the
 * back button do.
 */
export function useSubmenu(): UseSubmenuResult {
  const [isOpen, setIsOpen] = useState(false)
  const listId = useId()
  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  return { isOpen, listId, open, close }
}

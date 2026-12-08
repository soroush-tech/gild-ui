'use client'

import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import {
  TABS_AT_REST,
  isSameScroll,
  readScroll,
  scrollTabsByView,
  type TabsScrollState,
} from '@gild-ui/shared/dom/tabs'

export interface UseTabsScrollResult extends TabsScrollState {
  /** Re-reads where the list stands - after its tabs change size from outside. */
  update: () => void
  /** Scrolls the list a view's worth toward its start (`-1`) or end (`1`). */
  scrollByView: (direction: -1 | 1) => void
}

/**
 * Keeps track of a scrolling tab list - whether its tabs overflow, and on which side some
 * are out of view - as it scrolls, resizes and re-renders.
 */
export function useTabsScroll(
  listRef: RefObject<HTMLElement | null>,
  isEnabled: boolean,
  isVertical: boolean
): UseTabsScrollResult {
  const [state, setState] = useState(TABS_AT_REST)

  const update = useCallback(() => {
    if (!isEnabled) return
    const next = readScroll(listRef.current as HTMLElement, isVertical)
    setState((previous) => (isSameScroll(previous, next) ? previous : next))
  }, [listRef, isEnabled, isVertical])

  // Every render: a tab added, removed or relabelled changes the answer.
  useLayoutEffect(update)

  useEffect(() => {
    if (!isEnabled) return undefined
    const list = listRef.current as HTMLElement
    list.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(list)
    return () => {
      list.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      observer?.disconnect()
    }
  }, [listRef, isEnabled, update])

  const scrollByView = (direction: -1 | 1) =>
    scrollTabsByView(listRef.current as HTMLElement, direction, isVertical)

  return { ...state, update, scrollByView }
}

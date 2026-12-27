'use client'

import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { TabValue } from '@gild-ui/react-core/Tabs/TabsContext'
import { isSameTabs, measureTabsOverflow } from '@gild-ui/shared/dom/tabs'

/**
 * The tabs of a row that don't fit whole in its list, for the row's menu - none unless
 * `isEnabled`. Each drawn tab is measured along the row (its `data-tab-value` root) and its size
 * kept, so a tab put in the menu comes back when the room grows. The room is the list's size less
 * its padding, and the gap its own, so the row's own content and the menu's button take their
 * room first. Measured after every render - a tab added, closed or renamed changes the answer -
 * and on every resize of the list; a measurement that changes nothing renders nothing, so the
 * button appearing can't make the row go back and forth. `update` measures again on demand.
 */
export function useTabsOverflow(
  listRef: RefObject<HTMLElement | null>,
  isEnabled: boolean,
  isVertical: boolean,
  values: readonly TabValue[],
  selected: TabValue | null
): { hidden: TabValue[]; update: () => void } {
  const sizes = useRef(new Map<TabValue, number>())
  const [hidden, setHidden] = useState<TabValue[]>([])

  const measure = () => {
    const list = listRef.current
    const out =
      isEnabled && list
        ? measureTabsOverflow(list, values, selected, sizes.current, isVertical)
        : []
    setHidden((before) => (isSameTabs(before, out) ? before : out))
  }
  // The observer calls the latest measurement, so it needn't be re-made on every render.
  const measureRef = useRef(measure)
  useLayoutEffect(() => {
    measureRef.current = measure
    measure()
  })

  useLayoutEffect(() => {
    const list = listRef.current
    if (!isEnabled || !list || typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(() => measureRef.current())
    observer.observe(list)
    return () => observer.disconnect()
  }, [listRef, isEnabled])

  const update = useCallback(() => measureRef.current(), [])
  return { hidden, update }
}

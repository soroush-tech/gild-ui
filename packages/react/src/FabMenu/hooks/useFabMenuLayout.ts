'use client'

import { useLayoutEffect, useState, type RefObject } from 'react'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import {
  fabMenuAskedLayout,
  fabMenuSpacing,
  isSameFabMenuLayout,
  measureFabMenuLayout,
  type FabMenuLayout,
} from '@gild-ui/shared/styles/FabMenu'
import type { FabMenuAlign, FabMenuDirection } from '@gild-ui/shared/props/FabMenu'

export type { FabMenuLayout } from '@gild-ui/shared/styles/FabMenu'

/**
 * Measures the actions against the window as the menu opens, and as the window or the page
 * moves under it: a row that is wider than the room beside the trigger becomes a column - above it
 * where there is more room above, else below - and a column is no wider or taller than the room it
 * has, so a long label is cut with an ellipsis and a long column scrolls. A column with no `align`
 * asked for goes toward the side of the window with more room, from the trigger's end edge when
 * the rooms are equal. Nothing is measured while the menu is closed: the layout is the one asked
 * for until it opens, its end edge when no `align` is, and once it closes it keeps the last one
 * measured - the actions leave from where they were - until another is asked for. The room kept from the window's edge
 * is `theme.space[2]`, the step between the actions `theme.space[1]`.
 */
export function useFabMenuLayout({
  isOpen,
  direction,
  align,
  listRef,
  triggerRef,
  itemCount,
}: {
  isOpen: boolean
  direction: FabMenuDirection
  /** The edge a column lines up with; with none, the one with more room beyond it. */
  align?: FabMenuAlign
  listRef: RefObject<HTMLElement | null>
  triggerRef: RefObject<HTMLElement | null>
  /** Measured again when the actions change in number. */
  itemCount: number
}): FabMenuLayout {
  const theme = useTheme()
  const { margin, gap } = fabMenuSpacing(theme.space)
  // The last layout measured, and the direction and align it was measured for.
  const [measured, setMeasured] = useState(() => ({
    layout: fabMenuAskedLayout(direction, align),
    direction,
    align,
  }))

  useLayoutEffect(() => {
    if (!isOpen) return undefined
    const measure = () => {
      const next = measureFabMenuLayout(listRef.current!, triggerRef.current!, {
        direction,
        align,
        margin,
        gap,
      })
      setMeasured((current) =>
        isSameFabMenuLayout(current.layout, next) &&
        current.direction === direction &&
        current.align === align
          ? current
          : { layout: next, direction, align }
      )
    }
    measure()
    window.addEventListener('resize', measure)
    // The trigger moves under a page that scrolls, unless it is fixed.
    window.addEventListener('scroll', measure, { passive: true })
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
    }
  }, [isOpen, direction, align, itemCount, margin, gap, listRef, triggerRef])

  // Closing, the actions keep their side until they are gone; opening measures again, before it is
  // painted.
  const isAsked = measured.direction === direction && measured.align === align
  return isOpen || isAsked ? measured.layout : fabMenuAskedLayout(direction, align)
}

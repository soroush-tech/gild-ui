'use client'

import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import {
  fabMenuAskedLayout,
  fabMenuIsRow,
  fabMenuLayout,
  fabMenuSpacing,
  isSameFabMenuLayout,
  type FabMenuLayout,
} from '@gild-ui/shared/styles/FabMenu'
import type { FabMenuAlign, FabMenuDirection } from '@gild-ui/shared/props/FabMenu'
import { measureInWindow, useLiveNumber, usePageScroll, useWindowSize } from '../../base'
import { useTheme } from '../../engine/styleEngine'
import type { FabMenuLayouts, FabMenuLiveLayout } from '../FabMenu.styles'

/** Where the actions go in each direction, and the direction the trigger was last measured in. */
export interface FabMenuPlacement {
  layouts: FabMenuLayouts<FabMenuLiveLayout>
  isRtl: boolean
}

/**
 * A layout with its room as live numbers: one CSS variable each on the web, so the list's class stays
 * the same as the room changes with every scroll and resize; the numbers on a phone.
 */
function useLiveLayout(layout: FabMenuLayout): FabMenuLiveLayout {
  const maxWidth = useLiveNumber(layout.maxWidth ?? 0)
  const maxHeight = useLiveNumber(layout.maxHeight ?? 0)
  return {
    ...layout,
    maxWidth: layout.maxWidth === undefined ? undefined : maxWidth,
    maxHeight: layout.maxHeight === undefined ? undefined : maxHeight,
  }
}

/** Both directions as they are asked for, before anything is measured: the end edge when no align is. */
const askedLayouts = (direction: FabMenuDirection, align?: FabMenuAlign): FabMenuLayouts => ({
  ltr: fabMenuAskedLayout(direction, align),
  rtl: fabMenuAskedLayout(direction, align),
})

/**
 * Measures the actions against the window while the menu is open: on every render (before paint on the
 * web), as the window changes and, on the web, as the page scrolls under it. A row that is wider than
 * the room beside the trigger becomes a column - above it where there is more room above, else below -
 * and a column is no wider than the room it has (on the web no taller, so it scrolls). A column with no
 * `align` goes toward the side of the window with more room. The room beside the trigger is the window's
 * left or right by the direction the page reads in, so the layout of each direction is worked out, and
 * the list draws the one of its direction. A row's own width is read while it is drawn as a row: a
 * column cuts its labels. Nothing is measured while the menu is closed: the layout is the one asked for
 * until it opens, and once it closes it keeps the last one measured - the actions leave from where they
 * were - until another direction or align is asked for. The room kept from the window's edge is
 * `theme.space[2]`, the step between the actions `theme.space[1]`.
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
  listRef: RefObject<unknown>
  triggerRef: RefObject<unknown>
  /** A row of another number of actions is another width, measured again. */
  itemCount: number
}): FabMenuPlacement {
  const theme = useTheme()
  const { margin, gap } = fabMenuSpacing(theme.space)
  const view = useWindowSize()
  // The last layouts measured, and the direction and align they were measured for.
  const [measured, setMeasured] = useState(() => ({
    layouts: askedLayouts(direction, align),
    direction,
    align,
    isRtl: false,
  }))
  // Closing, the actions keep their side until they are gone; opening measures again.
  const isAsked = measured.direction === direction && measured.align === align
  const layouts = isOpen || isAsked ? measured.layouts : askedLayouts(direction, align)
  // A row's own width (its actions, the steps between them and the one from the trigger), for a number
  // of actions: read while the actions are drawn as a row in both directions, whichever the page reads
  // in, and kept while a column cuts their labels.
  const row = useRef({ width: 0, count: itemCount, isKnown: false })

  const measure = () =>
    measureInWindow(triggerRef.current, (trigger) =>
      measureInWindow(listRef.current, (list) => {
        const { isRtl } = trigger
        if (row.current.count !== itemCount)
          row.current = { width: 0, count: itemCount, isKnown: false }
        if (fabMenuIsRow(layouts.ltr.direction) && fabMenuIsRow(layouts.rtl.direction))
          row.current = { width: list.width + gap, count: itemCount, isKnown: true }
        const measures = {
          direction,
          align,
          trigger: {
            top: trigger.top,
            bottom: trigger.top + trigger.height,
            left: trigger.left,
            right: trigger.left + trigger.width,
          },
          window: view,
          rowWidth: () => row.current.width,
          columnHeight: () => list.contentHeight,
          margin,
          gap,
        }
        // A row of a width not known yet is drawn as asked first, in both directions, to be measured.
        const next =
          fabMenuIsRow(direction) && !row.current.isKnown
            ? askedLayouts(direction, align)
            : {
                ltr: fabMenuLayout({ ...measures, isRtl: false }),
                rtl: fabMenuLayout({ ...measures, isRtl: true }),
              }
        setMeasured((current) =>
          isSameFabMenuLayout(current.layouts.ltr, next.ltr) &&
          isSameFabMenuLayout(current.layouts.rtl, next.rtl) &&
          current.direction === direction &&
          current.align === align &&
          current.isRtl === isRtl
            ? current
            : { layouts: next, direction, align, isRtl }
        )
      })
    )

  // Every render while open: a measure that changes nothing sets nothing.
  useLayoutEffect(() => {
    if (isOpen) measure()
  })
  usePageScroll(isOpen, measure)

  const ltr = useLiveLayout(layouts.ltr)
  const rtl = useLiveLayout(layouts.rtl)
  return { layouts: { ltr, rtl }, isRtl: measured.isRtl }
}

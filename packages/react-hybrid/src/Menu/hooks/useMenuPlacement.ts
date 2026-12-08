'use client'

import { useCallback } from 'react'
import { computeAnchoredPosition, placementRect } from '@gild-ui/shared/dom/anchoredPlacement'
import { getMenuPlacementOrigins, isMenuFlipped } from '@gild-ui/shared/dom/menu'
import type { MenuAlign, MenuPlacement } from '@gild-ui/shared/props/Menu'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'
import { useAnchoredLayout, type AnchoredLayoutContext } from '../../base'
import type { MenuPlaced } from '../MenuPaper'

/** Where a list was placed, and whether a list beside its row opened on the other side for want of room. */
export interface MenuPlacementResult extends MenuPlaced {
  isFlipped: boolean
}

export interface UseMenuPlacementParams {
  isOpen: boolean
  /** What the list opens against: a function that returns its trigger's box, or its row's entry. */
  anchor?: () => unknown
  /** A point of the window to open at instead - a context menu opens where it was asked for. */
  point?: PopoverPosition | null
  placement: MenuPlacement
  align: MenuAlign
  /** The least room between the list and the layer's edge, in pixels (points on a phone). */
  margin: number
}

/**
 * Places a menu's list against its anchor, or at a point, with the shared `useAnchoredLayout`: under its
 * trigger or beside its row, lined up with `align`, flipped for want of room and kept `margin` from the
 * edges. A submenu with room on neither side of its row opens under it (or over it) instead, so it never
 * covers the row it came from. The placement holds the most height the list may take, and whether a
 * list beside its row opened on the other side.
 */
export function useMenuPlacement({
  isOpen,
  anchor,
  point = null,
  placement,
  align,
  margin,
}: UseMenuPlacementParams) {
  const compute = useCallback(
    ({ anchorRect, point: at, surfaceSize, viewport, isRtl }: AnchoredLayoutContext) => {
      // A point with no element to go by is an anchor of no size, where the point is.
      const rect = anchorRect ?? placementRect(at!.top, at!.left, 0, 0)
      const context = { anchorRect: rect, surfaceSize, viewport, isRtl }
      const placed = computeAnchoredPosition({
        context,
        origins: getMenuPlacementOrigins(placement, align, margin, context),
        margin,
      })
      return {
        ...placed,
        maxHeight: viewport.height - 2 * margin,
        isFlipped: isMenuFlipped(placement, align, margin, { ...context, ...placed }),
      } satisfies MenuPlacementResult
    },
    [placement, align, margin]
  )
  return useAnchoredLayout({ isOpen, anchor, point, compute })
}

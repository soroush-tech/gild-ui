'use client'

import { useCallback, useState, type RefObject } from 'react'
import type { MenuAlign, MenuPlacement } from '@gild-ui/shared/props/Menu'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'
import { getMenuPlacementOrigins, isMenuFlipped } from '@gild-ui/shared/dom/menu'
import {
  useAnchoredPlacement,
  type AnchoredPlacement,
  type PlacementContext,
} from '../../utils/useAnchoredPlacement'

export interface UseMenuPlacementParams {
  isOpen: boolean
  /** The element the list opens against: its trigger, or its row. With `anchorPosition`, only its direction (left to right or right to left) is read. */
  anchorRef: RefObject<HTMLElement | null>
  /** A point in the window to open at instead - a context menu opens where it was asked for. */
  anchorPosition?: PopoverPosition | null
  /** The `position: fixed` surface to place. */
  surfaceRef: RefObject<HTMLElement | null>
  placement: MenuPlacement
  align: MenuAlign
  /** The least room between the list and the window's edge, in pixels. */
  margin: number
}

/**
 * Places a menu's `position: fixed` surface in the window, next to its anchor, with the shared
 * `useAnchoredPlacement`. A submenu with room on neither side of its row opens under it (or over
 * it) instead, so it never covers the row it came from. Returns whether a list beside its row
 * opened on the other side for want of room.
 */
export function useMenuPlacement({
  isOpen,
  anchorRef,
  surfaceRef,
  placement,
  align,
  margin,
  anchorPosition = null,
}: UseMenuPlacementParams): boolean {
  const [isFlipped, setIsFlipped] = useState(false)

  const getOrigins = useCallback(
    (context: PlacementContext) => getMenuPlacementOrigins(placement, align, margin, context),
    [placement, align, margin]
  )

  const onPlaced = useCallback(
    (placed: AnchoredPlacement) => {
      if (placement !== 'beside') return
      setIsFlipped(isMenuFlipped(placement, align, margin, placed))
    },
    [placement, align, margin]
  )

  useAnchoredPlacement({
    isOpen,
    anchorRef,
    surfaceRef,
    anchorPosition,
    getOrigins,
    margin,
    onPlaced,
  })

  return isFlipped
}

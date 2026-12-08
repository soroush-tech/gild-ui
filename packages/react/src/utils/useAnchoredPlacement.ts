'use client'

import { useCallback, useEffect, useLayoutEffect, type RefObject } from 'react'
import {
  placeAnchoredSurface,
  type AnchoredPlacement,
  type PlacementContext,
  type PlacementOrigins,
} from '@gild-ui/shared/dom/anchoredPlacement'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'

// The placement is `@gild-ui/shared`'s, written once for every platform; its names stay importable here.
export type { AnchoredPlacement, PlacementContext } from '@gild-ui/shared/dom/anchoredPlacement'

export interface UseAnchoredPlacementParams {
  isOpen: boolean
  /**
   * The element the surface is placed against. With `anchorPosition`, only its direction is read -
   * and it may hold no element at all: the point then stands for an anchor of no size, and the
   * surface keeps its `gap` from it and flips round it as it would round an element.
   */
  anchorRef: RefObject<HTMLElement | null>
  /** A point in the window to place at instead - a context menu opens where it was asked for. */
  anchorPosition?: PopoverPosition | null
  /** The `position: fixed` surface to place. */
  surfaceRef: RefObject<HTMLElement | null>
  /** The point of the anchor the surface meets, and the point of the surface that meets it. */
  getOrigins: (context: PlacementContext) => PlacementOrigins
  /** The least room between the surface and the window's edge, in pixels. */
  margin: number
  /** Room kept between the surface and the anchor itself, in pixels. Default: `0`. */
  gap?: number
  /** Told where the surface landed, each time it is placed. */
  onPlaced?: (placement: AnchoredPlacement) => void
}

/**
 * Places a `position: fixed` surface in the window next to its anchor - so a scrolling panel's
 * overflow never clips it, while it stays in its owner's box in the DOM. It is placed before
 * paint on every render while open, and again on resize and on any scroll. The surface starts
 * `visibility: hidden` and is shown here, as it is placed - in the same layout pass, so it is
 * visible by the time anything inside it takes focus. Where it goes is `placeAnchoredSurface`'s.
 */
export function useAnchoredPlacement({
  isOpen,
  anchorRef,
  surfaceRef,
  getOrigins,
  margin,
  gap = 0,
  anchorPosition = null,
  onPlaced,
}: UseAnchoredPlacementParams) {
  // Read as numbers, so a caller's new object for the same point doesn't re-place the surface.
  const pointTop = anchorPosition?.top
  const pointLeft = anchorPosition?.left ?? 0
  const place = useCallback(() => {
    const placed = placeAnchoredSurface({
      anchor: anchorRef.current,
      point: pointTop === undefined ? null : { top: pointTop, left: pointLeft },
      surface: surfaceRef.current,
      getOrigins,
      margin,
      gap,
    })
    if (placed) onPlaced?.(placed)
  }, [anchorRef, surfaceRef, getOrigins, margin, gap, pointTop, pointLeft, onPlaced])

  // Every render while open: content added, removed or relabelled changes the surface's size.
  useLayoutEffect(() => {
    if (isOpen) place()
  })

  useEffect(() => {
    if (!isOpen) return undefined
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [isOpen, place])
}

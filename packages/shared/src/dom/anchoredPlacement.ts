import type { PopoverOrigin, PopoverPosition } from '../props/Popover'
import { isRtl } from './isRtl'
import { computePopoverPosition } from './popoverPosition'

// Where a surface that floats beside an anchor goes - a tooltip, a menu's list: the origins a
// component chooses from the room there is, the anchor grown by a gap on the side the surface sits
// on, and the placement, flip and margin of `computePopoverPosition`. The arithmetic is every
// platform's; `placeAnchoredSurface` is the web's, which measures elements and writes the result.

const OPPOSITE: Record<string, string> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
}

/** A rect in the window: its edges and its size. */
export interface PlacementRect {
  top: number
  left: number
  right: number
  bottom: number
  width: number
  height: number
}

/** What the origins of a placement are chosen from: the anchor, the surface and the window. */
export interface PlacementContext {
  anchorRect: PlacementRect
  surfaceSize: { width: number; height: number }
  viewport: { width: number; height: number }
  /** Whether the anchor sits in a right-to-left page. */
  isRtl: boolean
}

export interface AnchoredPlacement extends PlacementContext {
  /** Where the surface landed in the window, after flipping and keeping inside the margin. */
  top: number
  left: number
}

/** The point of the anchor the surface meets, and the point of the surface that meets it. */
export interface PlacementOrigins {
  anchorOrigin: PopoverOrigin
  transformOrigin: PopoverOrigin
}

/** A rect of the window from its top, left and size. */
export const placementRect = (
  top: number,
  left: number,
  width: number,
  height: number
): PlacementRect => ({ top, left, width, height, right: left + width, bottom: top + height })

export interface AnchoredPositionParams {
  context: PlacementContext
  origins: PlacementOrigins
  /** The least room between the surface and the window's edge, in pixels. */
  margin: number
  /** Room kept between the surface and the anchor itself, in pixels. Default: `0`. */
  gap?: number
  /**
   * A point to place at, in the anchor's stead, when the anchor only says the direction: the surface
   * meets the point itself, with no gap.
   */
  point?: PopoverPosition | null
}

/**
 * Where the surface goes, in the window: its edge against the anchor grown by `gap` along the axis
 * it sits beside it on - so it keeps clear of the real one there, and lines up with its real edge
 * along the other axis - flipped for want of room and kept `margin` from the edges.
 */
export function computeAnchoredPosition({
  context,
  origins,
  margin,
  gap = 0,
  point = null,
}: AnchoredPositionParams): { top: number; left: number } {
  const rect = context.anchorRect
  const isBesideVertically =
    OPPOSITE[origins.anchorOrigin.vertical] === origins.transformOrigin.vertical
  const isBesideHorizontally =
    OPPOSITE[origins.anchorOrigin.horizontal] === origins.transformOrigin.horizontal
  const isBeside = isBesideVertically || isBesideHorizontally
  const gapY = isBesideVertically || !isBeside ? gap : 0
  const gapX = isBesideHorizontally || !isBeside ? gap : 0
  const anchorRect = {
    top: rect.top - gapY,
    left: rect.left - gapX,
    width: rect.width + 2 * gapX,
    height: rect.height + 2 * gapY,
  }
  const { top, left } = computePopoverPosition({
    anchorReference: point ? 'anchorPosition' : 'anchorEl',
    anchorPosition: point ?? undefined,
    anchorRect,
    paperRect: context.surfaceSize,
    ...origins,
    viewport: context.viewport,
    marginThreshold: margin,
  })
  // Placed against an anchor or a point, so it always has a top and a left.
  return { top: top!, left: left! }
}

export interface PlaceAnchoredSurfaceParams {
  /** The element the surface is placed against; with `point`, only its direction is read. */
  anchor: HTMLElement | null
  /** A point in the window to place at instead - a context menu opens where it was asked for. */
  point?: PopoverPosition | null
  /** The `position: fixed` surface to place. */
  surface: HTMLElement | null
  /** The origins of the placement, chosen from the room there is. */
  getOrigins: (context: PlacementContext) => PlacementOrigins
  /** The least room between the surface and the window's edge, in pixels. */
  margin: number
  /** Room kept between the surface and the anchor itself, in pixels. Default: `0`. */
  gap?: number
}

/**
 * Places a `position: fixed` surface in the window next to its anchor, and shows it: it starts
 * `visibility: hidden`. Returns where it landed, or `null` when there is nothing to place (no
 * surface), or nothing to place it by (neither an anchor nor a point: it is hidden then, not left
 * where it was). A point with no element to go by is an anchor of no size, where the point is -
 * placed as against an element, so the gap and the flip apply.
 */
export function placeAnchoredSurface({
  anchor,
  point = null,
  surface,
  getOrigins,
  margin,
  gap = 0,
}: PlaceAnchoredSurfaceParams): AnchoredPlacement | null {
  // A resize or scroll can land between the surface's removal and its listeners'.
  if (!surface) return null
  if (!anchor && !point) {
    surface.style.visibility = 'hidden'
    return null
  }
  const measured = anchor
    ? anchor.getBoundingClientRect()
    : placementRect(point!.top, point!.left, 0, 0)
  const rect = placementRect(measured.top, measured.left, measured.width, measured.height)
  const surfaceSize = { width: surface.offsetWidth, height: surface.offsetHeight }
  const viewport = { width: window.innerWidth, height: window.innerHeight }
  const context = { anchorRect: rect, surfaceSize, viewport, isRtl: isRtl(anchor ?? surface) }
  const { top, left } = computeAnchoredPosition({
    context,
    origins: getOrigins(context),
    margin,
    gap,
    // A bare point is the anchor itself; beside an element, the element only says the direction.
    point: anchor ? point : null,
  })
  surface.style.top = `${top}px`
  surface.style.left = `${left}px`
  // An ancestor with a transform, a filter or containment - a zoom wrapper, a sliding drawer -
  // makes itself the surface's containing block, so `fixed` no longer measures from the window.
  // Where the surface landed tells by how much, and it is moved back by that - when the box
  // measured is its own laid-out one: unlaid out (jsdom) it has no size, and scaled its size
  // differs, and either way it stays.
  const landed = surface.getBoundingClientRect()
  const isOwnBox = surfaceSize.width > 0 && Math.round(landed.width) === surfaceSize.width
  const shiftTop = Math.round(landed.top - top)
  const shiftLeft = Math.round(landed.left - left)
  if (isOwnBox && (shiftTop !== 0 || shiftLeft !== 0)) {
    surface.style.top = `${top - shiftTop}px`
    surface.style.left = `${left - shiftLeft}px`
  }
  surface.style.visibility = 'visible'
  return { ...context, top, left }
}

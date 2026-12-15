import type {
  PopoverAnchorEl,
  PopoverHorizontalOrigin,
  PopoverOrigin,
  PopoverPosition,
  PopoverReference,
  PopoverVerticalOrigin,
} from '../props/Popover'

// Where a popover goes: the point of its anchor (`anchorOrigin`) and its own point (`transformOrigin`),
// placed in the window, flipped to the other side of the anchor when the first has no room, and kept
// `marginThreshold` from the edges. Pure arithmetic over rects, so every platform places it the same:
// the web measures the anchor with `getBoundingClientRect`, a phone with `measureInWindow`.

/** Resolves the `anchorEl` prop, which may be an element or a function returning one. */
export function resolveAnchorEl(anchorEl: PopoverAnchorEl): HTMLElement | null {
  return (typeof anchorEl === 'function' ? anchorEl() : anchorEl) ?? null
}

/** Serializes a resolved transform origin (in px) to a CSS `transform-origin` value. */
export function getTransformOriginValue(origin: { vertical: number; horizontal: number }): string {
  return `${origin.horizontal}px ${origin.vertical}px`
}

/** Vertical offset within a rect for an anchor/transform origin keyword or explicit px. */
export function getOffsetTop(rect: { height: number }, vertical: PopoverVerticalOrigin): number {
  if (typeof vertical === 'number') {
    return vertical
  }
  if (vertical === 'center') {
    return rect.height / 2
  }
  if (vertical === 'bottom') {
    return rect.height
  }
  return 0
}

/** Horizontal offset within a rect for an anchor/transform origin keyword or explicit px. */
export function getOffsetLeft(
  rect: { width: number },
  horizontal: PopoverHorizontalOrigin
): number {
  if (typeof horizontal === 'number') {
    return horizontal
  }
  if (horizontal === 'center') {
    return rect.width / 2
  }
  if (horizontal === 'right') {
    return rect.width
  }
  return 0
}

export interface AnchorRect {
  top: number
  left: number
  width: number
  height: number
}

export interface ComputePopoverPositionParams {
  anchorReference: PopoverReference
  /** Bounding rect of the resolved `anchorEl`, or `null` when unavailable. */
  anchorRect: AnchorRect | null
  /** Explicit client coordinates, used when `anchorReference === 'anchorPosition'`. */
  anchorPosition?: PopoverPosition
  /** The popover surface's own size. */
  paperRect: { width: number; height: number }
  anchorOrigin: PopoverOrigin
  transformOrigin: PopoverOrigin
  viewport: { width: number; height: number }
  /** Minimum gap from the viewport edge; `null` disables edge clamping and flipping. */
  marginThreshold: number | null
  /**
   * Whether the anchor sits in a right-to-left page. The horizontal origins are then read from
   * the right: `'left'` is the start side, which is the right edge there, `'right'` the end, and a
   * number is measured from the right edge - the placement is the mirror of left to right.
   */
  isRtl?: boolean
}

export interface PositioningStyle {
  top: number | null
  left: number | null
  transformOrigin: string
}

type Origin = PopoverVerticalOrigin | PopoverHorizontalOrigin

/** Mirrors a keyword origin to the opposite edge; numbers and `center` are unchanged. */
function flipVertical(origin: PopoverVerticalOrigin): PopoverVerticalOrigin {
  if (origin === 'top') return 'bottom'
  if (origin === 'bottom') return 'top'
  return origin
}

function flipHorizontal(origin: PopoverHorizontalOrigin): PopoverHorizontalOrigin {
  if (origin === 'left') return 'right'
  if (origin === 'right') return 'left'
  return origin
}

interface AxisResult {
  position: number
  transformOffset: number
}

/**
 * Resolves one axis: places the paper at the preferred origin, flips to the opposite
 * origin when the preferred side overflows and the flipped side fits, then clamps the
 * chosen position inside the viewport (nudging the transform origin to match).
 */
interface AxisInput {
  anchorStart: number
  anchorSize: number
  anchorOrigin: Origin
  transformOrigin: Origin
  paperSize: number
  viewportSize: number
  margin: number | null
  offset: (size: number, origin: Origin) => number
  flip: (origin: Origin) => Origin
}

function resolveAxis({
  anchorStart,
  anchorSize,
  anchorOrigin,
  transformOrigin,
  paperSize,
  viewportSize,
  margin,
  offset,
  flip,
}: AxisInput): AxisResult {
  const preferredTransform = offset(paperSize, transformOrigin)
  const preferredPosition = anchorStart + offset(anchorSize, anchorOrigin) - preferredTransform

  let position = preferredPosition
  let transformOffset = preferredTransform

  if (margin != null) {
    const fits = (candidate: number) =>
      candidate >= margin && candidate + paperSize <= viewportSize - margin

    // Flip to the opposite side when the preferred one overflows but the flip fits.
    if (!fits(preferredPosition)) {
      const flippedTransform = offset(paperSize, flip(transformOrigin))
      const flippedPosition =
        anchorStart + offset(anchorSize, flip(anchorOrigin)) - flippedTransform
      if (fits(flippedPosition)) {
        position = flippedPosition
        transformOffset = flippedTransform
      }
    }

    // Clamp whatever side we landed on back inside the viewport.
    if (position < margin) {
      const diff = position - margin
      position -= diff
      transformOffset += diff
    } else if (position + paperSize > viewportSize - margin) {
      const diff = position + paperSize - (viewportSize - margin)
      position -= diff
      transformOffset += diff
    }
  }

  return { position, transformOffset }
}

/**
 * Places the paper so its `transformOrigin` meets the anchor's `anchorOrigin`, flipping
 * to the opposite side at a viewport edge and clamping as a fallback. Returns `null`
 * coordinates for `anchorReference === 'none'`. With `isRtl`, the horizontal origins are
 * the start and end sides, read from the right, and the result is the mirror of left to right.
 */
export function computePopoverPosition(params: ComputePopoverPositionParams): PositioningStyle {
  const {
    anchorReference,
    anchorRect,
    anchorPosition,
    paperRect,
    anchorOrigin,
    transformOrigin,
    viewport,
    marginThreshold,
    isRtl = false,
  } = params

  // Right to left, the horizontal axis is placed as it is left to right, in a window turned round
  // (`x` is `viewport.width - x` there), and turned back at the end.
  const fromStart = (offsetFromLeft: number, width: number) =>
    isRtl ? width - offsetFromLeft : offsetFromLeft

  if (anchorReference === 'none') {
    return {
      top: null,
      left: null,
      transformOrigin: getTransformOriginValue({
        vertical: getOffsetTop(paperRect, transformOrigin.vertical),
        horizontal: fromStart(
          getOffsetLeft(paperRect, transformOrigin.horizontal),
          paperRect.width
        ),
      }),
    }
  }

  // A point anchor (anchorPosition) has zero size, so anchorOrigin resolves to the point itself.
  const rect: AnchorRect =
    anchorReference === 'anchorPosition'
      ? { top: anchorPosition?.top ?? 0, left: anchorPosition?.left ?? 0, width: 0, height: 0 }
      : (anchorRect ?? { top: 0, left: 0, width: 0, height: 0 })

  const vertical = resolveAxis({
    anchorStart: rect.top,
    anchorSize: rect.height,
    anchorOrigin: anchorOrigin.vertical,
    transformOrigin: transformOrigin.vertical,
    paperSize: paperRect.height,
    viewportSize: viewport.height,
    margin: marginThreshold,
    offset: (size, origin) => getOffsetTop({ height: size }, origin as PopoverVerticalOrigin),
    flip: (origin) => flipVertical(origin as PopoverVerticalOrigin),
  })

  const horizontal = resolveAxis({
    anchorStart: isRtl ? viewport.width - rect.left - rect.width : rect.left,
    anchorSize: rect.width,
    anchorOrigin: anchorOrigin.horizontal,
    transformOrigin: transformOrigin.horizontal,
    paperSize: paperRect.width,
    viewportSize: viewport.width,
    margin: marginThreshold,
    offset: (size, origin) => getOffsetLeft({ width: size }, origin as PopoverHorizontalOrigin),
    flip: (origin) => flipHorizontal(origin as PopoverHorizontalOrigin),
  })

  // Floor (not round) so the surface abuts the anchor: rounding a fractional anchor edge
  // up would leave a hairline gap below the trigger (visible on borderless surfaces). Right to
  // left, the start is rounded the same way, toward the start: the left edge up.
  return {
    top: Math.floor(vertical.position),
    left: isRtl
      ? Math.ceil(viewport.width - horizontal.position - paperRect.width)
      : Math.floor(horizontal.position),
    transformOrigin: getTransformOriginValue({
      vertical: vertical.transformOffset,
      horizontal: fromStart(horizontal.transformOffset, paperRect.width),
    }),
  }
}

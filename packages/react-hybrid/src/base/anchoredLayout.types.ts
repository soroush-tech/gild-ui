import type { ReactNode, RefObject } from 'react'
import type { PlacementRect } from '@gild-ui/shared/dom/anchoredPlacement'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'
import type { Base, LayoutEvent } from './types'

// The declaration of the seam that places a surface against an anchor: its web file and its `.native`
// file are both annotated with these types.

/** What a placement is computed from, in the coordinates of the layer the surface is placed in. */
export interface AnchoredLayoutContext {
  /** The anchor's rect; `null` when there is none to measure. */
  anchorRect: PlacementRect | null
  /** The point given, in the layer's coordinates; `null` with none. */
  point: PopoverPosition | null
  /** The surface's own size. */
  surfaceSize: { width: number; height: number }
  /** The layer's size: the window on the web. */
  viewport: { width: number; height: number }
  /** Whether the page (the web: the anchor's nearest `dir`) or the app (a phone) lays out from right to left. */
  isRtl: boolean
}

/** Where the surface goes: its top and left in the layer (`null` leaves one as it is), and the point it grows from. */
export interface AnchoredLayoutPlacement {
  top: number | null
  left: number | null
  /** A CSS `transform-origin` (`'12px 0px'`), which both platforms take. */
  transformOrigin?: string
}

/** How a surface is placed. */
export interface AnchoredLayoutOptions<T extends AnchoredLayoutPlacement> {
  /** Whether the surface is shown: it is placed only then. */
  isOpen: boolean
  /** The anchor: an element of the page, a phone's view (what a `ref` holds), a function that returns one, or none. */
  anchor?: unknown
  /** A point of the window (`clientX`/`clientY` on the web, `pageX`/`pageY` on a phone), given to `compute` in the layer's coordinates. */
  point?: PopoverPosition | null
  /** Where the surface goes in this context; `null` hides it (nothing to place it by). */
  compute: (context: AnchoredLayoutContext) => T | null
}

/** The props of `AnchorLayer`. */
export interface AnchorLayerProps {
  /** The surface and what goes with it. */
  children?: ReactNode
  /** The layer's view, which a phone measures in the window. */
  layerRef?: RefObject<unknown>
  /** Called with the layer's size, on a phone. */
  onLayout?: (event: LayoutEvent) => void
}

/** What a placed surface is given, and its placement. */
export interface AnchoredLayout<T extends AnchoredLayoutPlacement> {
  /** The last placement, while open; `null` until the surface is placed, and while it has nothing to be placed by. */
  placement: T | null
  /** The surface's element: the web writes its `top`, `left` and `transform-origin` (a phone styles them from `placement`). */
  surfaceRef: RefObject<HTMLElement | null>
  /** The surface's props: its size, on a phone. */
  surfaceProps: { onLayout?: (event: LayoutEvent) => void }
  /** The props of the `AnchorLayer` around the surface. */
  layerProps: Omit<AnchorLayerProps, 'children'>
  /** Places the surface again, now. */
  update: () => void
}

/**
 * Places a surface against an anchor or a point. On the web: the anchor's `getBoundingClientRect`, the
 * surface's size and the window, before paint on every render while open, and on a resize or any
 * scroll; it writes `top`, `left` and `transform-origin` on the element (a style per place would be a
 * class per place), and moves it back by what a transformed ancestor shifts it. On a phone: the anchor
 * and the layer measured in the window (`measureInWindow`), the sizes of both from `onLayout`, on every
 * render while open; the component styles the placement in its `native` part.
 */
export type UseAnchoredLayout = <T extends AnchoredLayoutPlacement>(
  options: AnchoredLayoutOptions<T>
) => AnchoredLayout<T>

/** What a placed surface is laid in: nothing of its own on the web; a view over the whole of its layer on a phone, measured. */
export type AnchorLayerComponent = Base<AnchorLayerProps>

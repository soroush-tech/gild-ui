import type { ReactNode } from 'react'

// The declaration of the seam that follows a press and a drag on an element: its web file and its
// `.native` file are both annotated with these types.

/** Where a press is on the element it went down on, and that element's box: the same shape on both platforms. */
export interface DragPoint {
  /** From the element's left edge (the start edge left to right), in pixels on the web, points on a phone. */
  x: number
  /** From the element's top edge. */
  y: number
  /** The element's width. */
  width: number
  /** The element's height. */
  height: number
  /** Whether the element lays out right to left, where its start edge is the right one. */
  isRtl: boolean
}

/** What a drag tells: the press, each move while it is held, and its end. The event is the platform's own. */
export interface DragOptions {
  /** A disabled element takes no press. */
  isDisabled: boolean
  /** A press went down: whether it starts a drag, which then follows the press until it ends. */
  onStart: (point: DragPoint, event: object) => boolean
  /** The held press moved. */
  onMove: (point: DragPoint, event: object) => void
  /** The press ended: it was released, or another element (a scroll) took it. */
  onEnd: (event: object) => void
}

/** A drag on an element: its props, what renders inside it, and its direction. */
export interface Drag {
  /** The props of the element dragged on: the pointer's on the web, the responder's and `onLayout` on a phone. */
  rootProps: object
  /** What renders inside the element: on a phone a view at its start edge that tells its direction; nothing on the web. */
  probe: ReactNode
  /** Whether the element lays out right to left. */
  isRtl: () => boolean
}

/**
 * Follows a press and a drag on an element, wherever the pointer goes. On the web the pointer is
 * captured on a press of its primary button, and the point is read from the element's box; a release
 * that never came (the button is up on a move) ends the drag. On a phone the element is the responder of
 * the finger, which no scroll around it takes over, and the point is the finger's place on it; the
 * element's children take no touch, so the place is the element's own.
 */
export type UseDrag = (options: DragOptions) => Drag

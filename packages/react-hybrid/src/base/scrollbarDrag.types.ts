import type { RefObject } from 'react'

// The declaration of the seam that drags a scrollbar drawn over a scroll view: its web file and its
// `.native` file are both annotated with these types.

/** Where the thumb sits on its track, in percent of the track. */
export interface ScrollbarThumb {
  start: number
  size: number
}

/** The press of a drawn scrollbar's track, and whether its thumb is being dragged. */
export interface ScrollbarDrag {
  /** Whether the thumb is dragged now, which holds it shown while the pointer leaves. */
  isDragging: boolean
  /** For the track, on the web: on the thumb it drags it, elsewhere it pages one view toward the pointer. */
  onPointerDown?: (event: never) => void
}

/**
 * The drag of a scrollbar drawn over the scroll view `viewport` holds, along `axis`, whose thumb is
 * `thumb`. On the web a press on the thumb drags it, with the pointer captured, and a press on the
 * track pages; a phone's finger scrolls the content itself, so its drawn scrollbar takes no press.
 */
export type UseScrollbarDrag = (
  viewport: RefObject<unknown>,
  axis: 'x' | 'y',
  thumb: ScrollbarThumb | null
) => ScrollbarDrag

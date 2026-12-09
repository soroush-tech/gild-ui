import type { ScrollAxis } from '../props/ScrollArea'

// The scrollbar of a scrolling box drawn over it: where its thumb sits, what a drag of the thumb and a
// press on the track do. The DOM part of a `ScrollArea`, which each platform's component and its
// state (a hook, a composable) call.

/** What a scrolling box reports about itself along one axis, in pixels. */
export interface ScrollMetrics {
  /** How far it is scrolled: `scrollTop` or `scrollLeft`. */
  offset: number
  /** The length of its content: `scrollHeight` or `scrollWidth`. */
  content: number
  /** The length of its view: `clientHeight` or `clientWidth`. */
  view: number
}

/** Where the thumb sits on its track, in percent of the track. */
export interface Thumb {
  start: number
  size: number
}

/** The shortest the thumb gets, so a long list still leaves something to grab. */
export const MIN_THUMB_PX = 24

/**
 * The thumb for a box scrolled to `offset`, or `null` when nothing overflows. Its size is the
 * share of the content in view, never under `MIN_THUMB_PX`; it travels the rest of the track as
 * the box travels its scroll range, so the thumb end meets the track end at the end.
 */
export const getThumb = ({ offset, content, view }: ScrollMetrics): Thumb | null => {
  const range = content - view
  if (range <= 0 || view <= 0) return null
  const size = Math.min(100, Math.max(view / content, MIN_THUMB_PX / view) * 100)
  const travelled = Math.min(1, Math.max(0, offset / range))
  return { start: travelled * (100 - size), size }
}

/**
 * The scroll offset a thumb dragged `by` pixels from `from` asks for: the drag covers the thumb
 * travel, which maps onto the whole scroll range of the box.
 */
export const getScrollForDrag = (from: number, by: number, metrics: ScrollMetrics): number => {
  const thumb = getThumb(metrics)
  if (thumb === null) return from
  const travel = metrics.view * (1 - thumb.size / 100)
  const range = metrics.content - metrics.view
  return Math.min(range, Math.max(0, from + (by * range) / travel))
}

// Along a row in a right-to-left page `scrollLeft` is 0 at the start, on the right, and runs
// negative: the thumb counts from the start in both directions, and `sign` turns it back. The
// direction is the nearest `dir`.
const getSign = (box: HTMLElement, axis: ScrollAxis) =>
  axis === 'x' && box.closest('[dir]')?.getAttribute('dir') === 'rtl' ? -1 : 1

/** The metrics of `box` along `axis`, counted from the start in both directions. */
export const getScrollMetrics = (box: HTMLElement, axis: ScrollAxis): ScrollMetrics =>
  axis === 'y'
    ? { offset: box.scrollTop, content: box.scrollHeight, view: box.clientHeight }
    : { offset: Math.abs(box.scrollLeft), content: box.scrollWidth, view: box.clientWidth }

const scrollTo = (box: HTMLElement, axis: ScrollAxis, offset: number) => {
  if (axis === 'y') box.scrollTop = offset
  else box.scrollLeft = getSign(box, axis) * offset
}

/**
 * Calls `measure` with the thumb of `box` along `axis` now, and again when it scrolls and when it or
 * its content changes size. Returns what stops it.
 */
export function followThumb(
  box: HTMLElement,
  axis: ScrollAxis,
  measure: (thumb: Thumb | null) => void
): () => void {
  const update = () => measure(getThumb(getScrollMetrics(box, axis)))
  update()
  box.addEventListener('scroll', update, { passive: true })
  // Where there is no observer - a test DOM - it is measured on mount and on scroll only.
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
  observer?.observe(box)
  for (const child of box.children) observer?.observe(child)
  return () => {
    box.removeEventListener('scroll', update)
    observer?.disconnect()
  }
}

/** What a pointer-down on a track carries: the event of the web, in either framework. */
export interface TrackPointer {
  button: number
  pointerId: number
  clientX: number
  clientY: number
  currentTarget: EventTarget | null
  preventDefault: () => void
}

/**
 * A press on the track of `box` along `axis`, whose thumb is `thumb`: on the thumb it drags it, with
 * the pointer captured so the drag goes on wherever the pointer goes, and returns what ends the drag
 * (`onEnd` is called when it ends); elsewhere it pages one view toward the pointer, as a native track
 * does, and returns `null`. Anything but the main button does nothing.
 */
export function pressTrack(
  event: TrackPointer,
  box: HTMLElement,
  axis: ScrollAxis,
  thumb: Thumb | null,
  onEnd: () => void
): (() => void) | null {
  if (thumb === null || event.button !== 0) return null
  // No compatibility mouse events follow, so dragging the thumb selects no text on the way.
  event.preventDefault()
  const target = event.currentTarget as HTMLElement
  const sign = getSign(box, axis)
  const track = target.getBoundingClientRect()
  // Across a row, from the start of the line: the right edge when it reads right to left.
  const across = sign === 1 ? event.clientX - track.left : track.right - event.clientX
  const at =
    axis === 'y' ? ((event.clientY - track.top) / track.height) * 100 : (across / track.width) * 100
  if (at < thumb.start || at > thumb.start + thumb.size) {
    // Off the thumb: one view toward the pointer, as a native track does.
    const page = getScrollMetrics(box, axis).view * (at < thumb.start ? -1 : 1)
    box.scrollBy(axis === 'y' ? { top: page } : { left: page * sign })
    return null
  }
  const origin = axis === 'y' ? event.clientY : event.clientX
  const from = getScrollMetrics(box, axis).offset
  const handleMove = (moved: PointerEvent) => {
    const by = ((axis === 'y' ? moved.clientY : moved.clientX) - origin) * sign
    scrollTo(box, axis, getScrollForDrag(from, by, getScrollMetrics(box, axis)))
  }
  const end = () => {
    target.removeEventListener('pointermove', handleMove)
    target.removeEventListener('pointerup', end)
    target.removeEventListener('pointercancel', end)
    onEnd()
  }
  target.setPointerCapture(event.pointerId)
  target.addEventListener('pointermove', handleMove)
  target.addEventListener('pointerup', end)
  target.addEventListener('pointercancel', end)
  return end
}

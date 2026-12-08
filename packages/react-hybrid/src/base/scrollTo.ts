import type { ScrollIntoView, ScrollTo } from './types'

/**
 * Scrolls the box of a `BaseScrollView` on the web, at once: `y` down, and `x` from the start edge,
 * which right to left is the right, where the browser counts `scrollLeft` down from 0.
 */
export const scrollTo: ScrollTo = (element, { x, y }) => {
  const box = element as HTMLElement
  if (y !== undefined) box.scrollTop = y
  if (x === undefined) return
  const isRtl = box.closest('[dir]')?.getAttribute('dir') === 'rtl'
  box.scrollLeft = isRtl ? -x : x
}

/** Brings the element into the view of the boxes that scroll around it, the nearest way (a document without layout has no such scroll). */
export const scrollIntoView: ScrollIntoView = (element) =>
  (element as Partial<Pick<HTMLElement, 'scrollIntoView'>>).scrollIntoView?.({ block: 'nearest' })

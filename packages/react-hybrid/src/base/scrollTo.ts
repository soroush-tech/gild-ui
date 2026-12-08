import type { ScrollIntoView, ScrollTo } from './types'

/** Whether the user asks for less motion (a document with no media queries, as a test's, asks nothing). */
const isMotionReduced = () =>
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

/**
 * Scrolls the box of a `BaseScrollView` on the web: `y` down, and `x` from the start edge, which right
 * to left is the right, where the browser counts `scrollLeft` down from 0. `animated` scrolls smoothly,
 * but at once when the user asks for less motion (or the document cannot scroll smoothly).
 */
export const scrollTo: ScrollTo = (element, { x, y, animated = false }) => {
  const box = element as HTMLElement
  const isRtl = box.closest('[dir]')?.getAttribute('dir') === 'rtl'
  const left = x === undefined || !isRtl ? x : -x
  if (animated && typeof box.scrollTo === 'function' && !isMotionReduced()) {
    box.scrollTo({
      ...(y !== undefined && { top: y }),
      ...(left !== undefined && { left }),
      behavior: 'smooth',
    })
    return
  }
  if (y !== undefined) box.scrollTop = y
  if (left !== undefined) box.scrollLeft = left
}

/** Brings the element into the view of the boxes that scroll around it, the nearest way (a document without layout has no such scroll). */
export const scrollIntoView: ScrollIntoView = (element) =>
  (element as Partial<Pick<HTMLElement, 'scrollIntoView'>>).scrollIntoView?.({ block: 'nearest' })

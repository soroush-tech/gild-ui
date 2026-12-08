import type { ScrollTo } from './types'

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

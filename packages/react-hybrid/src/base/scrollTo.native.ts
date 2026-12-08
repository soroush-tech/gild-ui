import type { ScrollIntoView, ScrollTo } from './types'

interface PhoneScrollView {
  scrollTo: (target: { x?: number; y?: number; animated?: boolean }) => void
}

/** Scrolls the platform's scroll view a `BaseScrollView`'s `ref` holds, `animated` or at once. */
export const scrollTo: ScrollTo = (element, { x, y, animated = false }) => {
  ;(element as PhoneScrollView).scrollTo({ x, y, animated })
}

/** A phone's finger scrolls, and its keys walk nothing: nothing to bring into view. */
export const scrollIntoView: ScrollIntoView = () => {}

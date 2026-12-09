import { useEffect, useRef } from 'react'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import type { MeasureInWindow, UsePageScroll } from './measure.types'

/** The element's box in the window, its content's size and its direction, at once. */
export const measureInWindow: MeasureInWindow = (node, callback) => {
  const element = node as HTMLElement | null
  if (!element) return
  const { top, left, width, height } = element.getBoundingClientRect()
  callback({
    top,
    left,
    width,
    height,
    contentWidth: element.scrollWidth,
    contentHeight: element.scrollHeight,
    isRtl: isRtl(element),
  })
}

/** Calls the latest `onScroll` on a scroll of the window or of any element of the page, while enabled. */
export const usePageScroll: UsePageScroll = (isEnabled, onScroll) => {
  const latest = useRef(onScroll)
  useEffect(() => {
    latest.current = onScroll
  })
  useEffect(() => {
    if (!isEnabled) return
    const handleScroll = () => latest.current()
    const options = { capture: true, passive: true }
    window.addEventListener('scroll', handleScroll, options)
    return () => window.removeEventListener('scroll', handleScroll, options)
  }, [isEnabled])
}

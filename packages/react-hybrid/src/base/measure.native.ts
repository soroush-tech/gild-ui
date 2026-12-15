import { I18nManager } from 'react-native'
import type { MeasureInWindow, UsePageScroll } from './measure.types'

/** A view a phone measures in the window. */
interface Measurable {
  measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void
}

/**
 * The view's box in the window, when the platform answers: a view grows to its content, so the content
 * is its size; right to left as the app lays out.
 */
export const measureInWindow: MeasureInWindow = (node, callback) => {
  const view = node as Measurable | null
  if (!view) return
  view.measureInWindow((left, top, width, height) =>
    callback({
      top,
      left,
      width,
      height,
      contentWidth: width,
      contentHeight: height,
      isRtl: I18nManager.isRTL,
    })
  )
}

/** Nothing on a phone: its screen does not move under a view that floats. */
export const usePageScroll: UsePageScroll = () => {}

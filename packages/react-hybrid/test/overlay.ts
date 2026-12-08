import { act, fireEvent, screen } from '@testing-library/react'
import type { OverlayTest, Rect } from './overlay.types'

/** Gives `element` a value of a property jsdom computes as 0. */
const define = (element: object, name: string, value: unknown) =>
  Object.defineProperty(element, name, { configurable: true, writable: true, value })

/** A `getBoundingClientRect` that answers `rect`. */
const boxOf =
  ({ top, left, width, height }: Rect) =>
  () =>
    ({
      top,
      left,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
    }) as DOMRect

/** Places an element of the page at `rect` in the window. */
const place = (element: HTMLElement, rect: Rect) =>
  define(element, 'getBoundingClientRect', boxOf(rect))

export const overlay: OverlayTest = {
  anchorAt: (rect) => {
    const element = document.createElement('div')
    document.body.append(element)
    place(element, rect)
    return element
  },
  placeHost: (testId, rect) => place(screen.getByTestId(testId), rect),
  layOut: (testId, { surface, layer }) => {
    const element = screen.getByTestId(testId)
    define(element, 'offsetWidth', surface.width)
    define(element, 'offsetHeight', surface.height)
    act(() => {
      define(window, 'innerWidth', layer.width)
      define(window, 'innerHeight', layer.height)
      window.dispatchEvent(new Event('resize'))
    })
  },
  placedAt: (testId) => {
    const { top, left, transformOrigin } = screen.getByTestId(testId).style
    return {
      ...(top && { top: Number.parseFloat(top) }),
      ...(left && { left: Number.parseFloat(left) }),
      ...(transformOrigin && { transformOrigin }),
    }
  },
  escape: () => {
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
  },
  accessibilityEscape: () => {},
  setRtl: (isRtl) => {
    if (isRtl) document.documentElement.setAttribute('dir', 'rtl')
    else document.documentElement.removeAttribute('dir')
  },
  hover: (testId) => {
    fireEvent.mouseEnter(screen.getByTestId(testId))
  },
  unhover: (testId) => {
    fireEvent.mouseLeave(screen.getByTestId(testId))
  },
  hold: (testId) => {
    fireEvent.touchStart(screen.getByTestId(testId))
  },
  holdEnd: (testId) => {
    fireEvent.touchEnd(screen.getByTestId(testId))
  },
  pressBackdrop: () => {
    const backdrops = document.querySelectorAll('[role="presentation"] > [aria-hidden="true"]')
    fireEvent.click(backdrops[backdrops.length - 1])
  },
  pressOutside: () => {
    fireEvent.pointerDown(document.body)
  },
}

import { act, fireEvent, screen } from '@testing-library/react'
import type { OverlayTest, Rect, Size } from './overlay.types'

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

/** The nearest element around the element of this test id whose place was written on it. */
const surfaceAround = (testId: string) => {
  let element = screen.getByTestId(testId).parentElement as HTMLElement
  while (element.style.top === '') element = element.parentElement as HTMLElement
  return element
}

/** Where an element was placed: what was written on it. */
const placedOn = (element: HTMLElement) => {
  const { top, left, transformOrigin } = element.style
  return {
    ...(top && { top: Number.parseFloat(top) }),
    ...(left && { left: Number.parseFloat(left) }),
    ...(transformOrigin && { transformOrigin }),
  }
}

/** The surface `element` is `surface` big, in a window of the layer's size. */
const layOutElement = (
  element: HTMLElement,
  { surface, layer }: { surface: Size; layer: Rect }
) => {
  define(element, 'offsetWidth', surface.width)
  define(element, 'offsetHeight', surface.height)
  act(() => {
    define(window, 'innerWidth', layer.width)
    define(window, 'innerHeight', layer.height)
    window.dispatchEvent(new Event('resize'))
  })
}

export const overlay: OverlayTest = {
  anchorAt: (rect) => {
    const element = document.createElement('div')
    document.body.append(element)
    place(element, rect)
    return element
  },
  placeHost: (testId, rect) => place(screen.getByTestId(testId), rect),
  layOut: (testId, sizes) => layOutElement(screen.getByTestId(testId), sizes),
  placedAt: (testId) => placedOn(screen.getByTestId(testId)),
  layOutAround: (testId, sizes) => layOutElement(surfaceAround(testId), sizes),
  placedAround: (testId) => placedOn(surfaceAround(testId)),
  escape: () => {
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
  },
  accessibilityEscape: () => {},
  setRtl: () => {
    document.documentElement.setAttribute('dir', 'rtl')
  },
  setLtr: () => {
    document.documentElement.removeAttribute('dir')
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
  contextPress: (testId, { top, left }) => {
    fireEvent.contextMenu(screen.getByTestId(testId), { clientX: left, clientY: top })
  },
}

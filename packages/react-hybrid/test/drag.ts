import { fireEvent, screen } from '@testing-library/react'
import type { DragTest } from './drag.types'

// The pointer a test presses with: a pointer that is gone (`GONE`) can't be captured, as a synthetic one.
const POINTER = 1
const GONE = 99

/** Gives `element` a box at the page's origin, and the capture of a pointer, which jsdom lacks. */
const place = (element: HTMLElement, width: number, height: number) => {
  const captured = new Set<number>()
  Object.assign(element, {
    getBoundingClientRect: () => ({ left: 0, top: 0, right: width, bottom: height, width, height }),
    setPointerCapture: (id: number) => {
      if (id === GONE) throw new Error('NotFoundError')
      captured.add(id)
    },
    hasPointerCapture: (id: number) => captured.has(id),
    releasePointerCapture: (id: number) => captured.delete(id),
  })
}

export const drag: DragTest = {
  layout: (testId, { width, height }) => place(screen.getByTestId(testId), width, height),
  down: (testId, { x, y }, { button = 0, pointerId = POINTER } = {}) => {
    fireEvent.pointerDown(screen.getByTestId(testId), { clientX: x, clientY: y, button, pointerId })
  },
  move: (testId, { x, y }, { pointerId = POINTER, isButtonUp = false } = {}) => {
    fireEvent.pointerMove(screen.getByTestId(testId), {
      clientX: x,
      clientY: y,
      pointerId,
      buttons: isButtonUp ? 0 : 1,
    })
  },
  up: (testId, { pointerId = POINTER, how = 'up' } = {}) => {
    const element = screen.getByTestId(testId)
    if (how === 'up') fireEvent.pointerUp(element, { pointerId })
    else if (how === 'cancel') fireEvent.pointerCancel(element, { pointerId })
    else fireEvent.lostPointerCapture(element, { pointerId })
  },
  yields: () => false,
}

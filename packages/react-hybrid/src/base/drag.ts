import { useRef, type PointerEvent } from 'react'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import type { DragPoint, UseDrag } from './drag.types'

/** The point of a pointer event on the element it is followed on: from its box, and its direction. */
const pointOf = (event: PointerEvent<HTMLElement>): DragPoint => {
  const element = event.currentTarget
  const { left, top, width, height } = element.getBoundingClientRect()
  return { x: event.clientX - left, y: event.clientY - top, width, height, isRtl: isRtl(element) }
}

/**
 * A drag on the web: a press of the primary button that `onStart` takes captures the pointer, so the
 * element follows it outside its box; the press selects no text. A move with the button up is a release
 * that never came, taken by another element: it ends the drag.
 */
export const useDrag: UseDrag = ({ isDisabled, onStart, onMove, onEnd }) => {
  const element = useRef<HTMLElement>(null)
  // The pointer a drag follows; none between drags.
  const pointerId = useRef<number | null>(null)

  const end = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerId !== pointerId.current) return
    pointerId.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId)
    onEnd(event)
  }

  return {
    rootProps: {
      ref: element,
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (isDisabled || event.defaultPrevented || event.button !== 0) return
        if (!onStart(pointOf(event), event)) return
        event.preventDefault()
        pointerId.current = event.pointerId
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
          // A pointer that is gone (a synthetic event's) can't be captured; the drag still follows it.
        }
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerId !== pointerId.current) return
        if (event.buttons === 0) end(event)
        else onMove(pointOf(event), event)
      },
      onPointerUp: end,
      onPointerCancel: end,
      onLostPointerCapture: end,
    },
    probe: null,
    isRtl: () => element.current !== null && isRtl(element.current),
  }
}

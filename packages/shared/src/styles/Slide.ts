import type { SlideDirection } from '../props/Slide'
import { isTransitionIn, type TransitionStyleContext } from './Transition'

/** The edge a direction is in a right-to-left page: left and right change places. */
export const mirroredSlideDirection: Record<SlideDirection, SlideDirection> = {
  up: 'up',
  down: 'down',
  left: 'right',
  right: 'left',
}

/**
 * How far a box must move to be wholly outside the window, from where it is now: `rect` is the box
 * measured in its place, `window` the size of the window. In a right-to-left page it leaves by the
 * mirrored edge.
 */
export const getSlideOffset = (
  rect: { left: number; top: number; width: number; height: number },
  direction: SlideDirection,
  isRtl: boolean,
  window: { width: number; height: number }
) => {
  const toward = isRtl ? mirroredSlideDirection[direction] : direction
  if (toward === 'left') return `translateX(${-(rect.left + rect.width)}px)`
  if (toward === 'right') return `translateX(${window.width - rect.left}px)`
  if (toward === 'up') return `translateY(${-(rect.top + rect.height)}px)`
  return `translateY(${window.height - rect.top}px)`
}

/**
 * The child of a `Slide`: in its place while in, outside the window by `offset` (the last one
 * measured, none before the first move) while out, and hidden once out.
 */
export const slideStyles = ({
  status,
  duration,
  easing,
  offset,
}: TransitionStyleContext & { offset: string }) => ({
  transform: isTransitionIn(status) ? 'none' : offset || undefined,
  transition: `transform ${duration}ms ${easing}`,
  visibility: status === 'exited' ? ('hidden' as const) : undefined,
})

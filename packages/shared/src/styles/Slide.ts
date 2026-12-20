import { transition } from '@umber-style/motion'
import type { SlideDirection } from '../props/Slide'
import { isTransitionIn, type TransitionStyleContext } from './Transition'

/** The edge a direction is in a right-to-left page: left and right change places. */
export const mirroredSlideDirection: Record<SlideDirection, SlideDirection> = {
  up: 'up',
  down: 'down',
  left: 'right',
  right: 'left',
}

/** The axis a slide moves along. */
export type SlideAxis = 'translateX' | 'translateY'

/**
 * How far a box must move to be wholly outside the window, from where it is now, and along which axis:
 * `rect` is the box measured in its place, `window` the size of the window, `distance` in pixels. In a
 * right-to-left page it leaves by the mirrored edge.
 */
export const getSlideMove = (
  rect: { left: number; top: number; width: number; height: number },
  direction: SlideDirection,
  isRtl: boolean,
  window: { width: number; height: number }
): { axis: SlideAxis; distance: number } => {
  const toward = isRtl ? mirroredSlideDirection[direction] : direction
  if (toward === 'left') return { axis: 'translateX', distance: -(rect.left + rect.width) }
  if (toward === 'right') return { axis: 'translateX', distance: window.width - rect.left }
  if (toward === 'up') return { axis: 'translateY', distance: -(rect.top + rect.height) }
  return { axis: 'translateY', distance: window.height - rect.top }
}

/** The transform of a move of `getSlideMove`, in pixels: what a node is given to start from. */
export const getSlideOffset = (...args: Parameters<typeof getSlideMove>) => {
  const { axis, distance } = getSlideMove(...args)
  return `${axis}(${distance}px)`
}

/**
 * The child of a `Slide`: in its place while in, outside the window by `offset` (the last one
 * measured, none before the first move) while out, and hidden once out. On the web `offset` reads the
 * distance from a CSS variable (`translateY(var(...))`), so a child that takes its style as a class is
 * one class wherever it leaves from.
 */
export const slideStyles = ({
  status,
  duration,
  easing,
  offset,
}: TransitionStyleContext & { offset: string }) => ({
  transform: isTransitionIn(status) ? 'none' : offset || undefined,
  ...transition({ property: 'transform', duration, easing }),
  visibility: status === 'exited' ? ('hidden' as const) : undefined,
})

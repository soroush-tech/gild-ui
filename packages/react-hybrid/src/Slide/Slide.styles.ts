import type { SlideDirection } from '@gild-ui/shared/props/Slide'
import { isTransitionIn, type TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import type { LiveNumber, WindowSize } from '../base'
import type { SharedStyleObject } from '../engine/styleEngine'
import { motionStyle } from '../style/motion'

/** The axis a slide moves along. */
export type SlideAxis = 'translateX' | 'translateY'

/** The axis a slide moves along, and how far out of the window it is: a whole window's size toward its edge. */
export const slideOut = (
  direction: SlideDirection,
  { width, height }: WindowSize
): readonly [SlideAxis, number] => {
  if (direction === 'left') return ['translateX', -width]
  if (direction === 'right') return ['translateX', width]
  if (direction === 'up') return ['translateY', -height]
  return ['translateY', height]
}

/**
 * The move of a `Slide`: in its place while in, and while out a whole window away toward the edge of
 * its direction (`out`, from `slideOut`), which is outside the window from wherever it sits, and hidden.
 * Written left to right: the `rtl()` plugin of `configure` mirrors the move along the width on both
 * platforms. The move is the web's text and a phone's list, along one axis at both ends, so one value
 * moves. On the web the distance reads a CSS variable, so the move is one class whatever the window's
 * size is; a phone takes the number.
 */
export const slideMotion = (
  context: TransitionStyleContext,
  axis: SlideAxis,
  out: LiveNumber
): SharedStyleObject => {
  const isIn = isTransitionIn(context.status)
  // A phone's distance is the number itself (`useLiveNumber`), never a live value.
  const distance = isIn ? 0 : (out as number)
  return motionStyle(['transform'], context, {
    web: { transform: isIn ? 'none' : `${axis}(calc(${out} * 1px))` },
    native: {
      transform: [axis === 'translateX' ? { translateX: distance } : { translateY: distance }],
    },
  })
}

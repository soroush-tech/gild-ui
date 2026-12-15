import type { SlideDirection } from '@gild-ui/shared/props/Slide'
import { isTransitionIn, type TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import type { WindowSize } from '../base'
import type { SharedStyleObject } from '../engine/styleEngine'
import { motionStyle } from '../style/motion'

/** The axis a slide moves along, and how far out of the window it is: a whole window's size toward its edge. */
const outOf = (
  direction: SlideDirection,
  { width, height }: WindowSize
): readonly ['translateX' | 'translateY', number] => {
  if (direction === 'left') return ['translateX', -width]
  if (direction === 'right') return ['translateX', width]
  if (direction === 'up') return ['translateY', -height]
  return ['translateY', height]
}

/**
 * The move of a `Slide`: in its place while in, and while out a whole window away toward the edge of
 * `direction`, which is outside the window from wherever it sits, and hidden. Written left to right: the
 * `rtl()` plugin of `configure` mirrors the move along the width on both platforms. The move is the web's
 * text and a phone's list, along one axis at both ends, so one value moves.
 */
export const slideMotion = (
  context: TransitionStyleContext,
  direction: SlideDirection,
  window: WindowSize
): SharedStyleObject => {
  const [axis, out] = outOf(direction, window)
  const distance = isTransitionIn(context.status) ? 0 : out
  return motionStyle('transform', context, {
    web: { transform: distance === 0 ? 'none' : `${axis}(${distance}px)` },
    native: {
      transform: [axis === 'translateX' ? { translateX: distance } : { translateY: distance }],
    },
  })
}

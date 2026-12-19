import { growOutScale } from '@gild-ui/shared/styles/Grow'
import { isTransitionIn, type TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import type { SharedStyleObject } from '../engine/styleEngine'
import { motionStyle } from '../style/motion'

/**
 * The move of a `Grow`: in from three quarters of its size, fading as it does, and hidden while out. The
 * scale is the web's text and a phone's list, each the form its platform moves.
 */
export const growMotion = (context: TransitionStyleContext): SharedStyleObject => {
  const isIn = isTransitionIn(context.status)
  return motionStyle(['opacity', 'transform'], context, {
    opacity: isIn ? 1 : 0,
    web: { transform: isIn ? 'none' : `scale(${growOutScale})` },
    native: { transform: [{ scale: isIn ? 1 : growOutScale }] },
  })
}

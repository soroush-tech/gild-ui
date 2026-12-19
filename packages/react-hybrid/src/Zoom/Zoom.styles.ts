import { zoomOutScale } from '@gild-ui/shared/styles/Zoom'
import { isTransitionIn, type TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import type { SharedStyleObject } from '../engine/styleEngine'
import { motionStyle } from '../style/motion'

/**
 * The move of a `Zoom`: in from nothing and out to nothing, and hidden while out. The scale is the web's
 * text and a phone's list, each the form its platform moves.
 */
export const zoomMotion = (context: TransitionStyleContext): SharedStyleObject => {
  const isIn = isTransitionIn(context.status)
  return motionStyle(['transform'], context, {
    web: { transform: isIn ? 'none' : `scale(${zoomOutScale})` },
    native: { transform: [{ scale: isIn ? 1 : zoomOutScale }] },
  })
}

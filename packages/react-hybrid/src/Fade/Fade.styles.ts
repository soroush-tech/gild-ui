import { isTransitionIn, type TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import type { SharedStyleObject } from '../engine/styleEngine'
import { motionStyle } from '../style/motion'

/** The move of a `Fade`: in by its opacity, hidden while out. */
export const fadeMotion = (context: TransitionStyleContext): SharedStyleObject =>
  motionStyle(['opacity'], context, { opacity: isTransitionIn(context.status) ? 1 : 0 })

import { transition, type SharedStyleObject } from '../engine/styleEngine'
import { styled } from '../style/styled'
import type { Base } from './types'
import type { MotionTargetProps } from './MotionTarget.types'
import { BaseView } from './View'

// A phone's styles animate only on a component made with a motion key: the move is drawn on a view of its
// own around the child, made with one (every transition's keys then name what it moves), and the child is
// drawn as it is.
const MotionView = styled(BaseView, {
  label: 'MotionTarget',
  shouldForwardProp: (prop) => prop !== 'motion',
})<{ motion: SharedStyleObject }>(
  transition({ property: 'all', duration: 0 }),
  ({ motion }) => motion
)

/**
 * What a transition moves, on a phone: a view around its one child, which `nodeRef` is given, drawn with
 * the move and hidden from the screen reader while out.
 */
export const MotionTarget: Base<MotionTargetProps> = ({ children, nodeRef, motion, isHidden }) => (
  <MotionView ref={nodeRef} motion={motion} aria-hidden={isHidden || undefined}>
    {children}
  </MotionView>
)

import type { ReactElement, RefObject } from 'react'
import type { SharedStyleObject } from '../engine/styleEngine'

// The declaration of the seam that draws a transition: its web file and its `.native` file are both
// annotated with these types.

/** The props of `MotionTarget`. */
export interface MotionTargetProps {
  /** The one element that moves. */
  children: ReactElement
  /** Given the node that moves, for the transition's callbacks: the child on the web, the view around it on a phone. */
  nodeRef: RefObject<unknown>
  /** The style of the move where it is now: what it draws, and the transition's keys. */
  motion: SharedStyleObject
  /** Out, and hidden: a phone hides the view around the child from the screen reader. */
  isHidden: boolean
  /**
   * Moving in or out: a phone draws the view around the child and what it holds as one picture, so a
   * fade takes the shadow of a raised surface inside it along. The web composes it so already.
   */
  isMoving?: boolean
}

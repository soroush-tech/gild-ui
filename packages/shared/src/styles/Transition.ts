import type { TransitionStatus, TransitionTimeout } from '../props/Transition'

/** What a transition's style is drawn from: where it is, and how long and how smoothly it moves. */
export interface TransitionStyleContext {
  status: TransitionStatus
  /** Milliseconds, for this way - nil for a user who asked for less motion. */
  duration: number
  /** The CSS timing function. */
  easing: string
}

/** The media query of a user who asked for less motion: a transition then ends at once. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/** Whether a transition is in, or on its way in. */
export const isTransitionIn = (status: TransitionStatus) =>
  status === 'entering' || status === 'entered'

/**
 * The status a transition starts in. A node shown on the first render starts out when it is to
 * appear, so it has a state to move from; a node not shown is out, or not in the tree at all.
 */
export const getInitialTransitionStatus = ({
  isShown,
  shouldAppear,
  shouldMountOnEnter,
  shouldUnmountOnExit,
}: {
  isShown: boolean
  shouldAppear: boolean
  shouldMountOnEnter: boolean
  shouldUnmountOnExit: boolean
}): TransitionStatus => {
  if (isShown) return shouldAppear ? 'exited' : 'entered'
  return shouldMountOnEnter || shouldUnmountOnExit ? 'unmounted' : 'exited'
}

/** How long a move takes, in milliseconds: the timeout of its way. */
export const getTransitionDuration = (timeout: TransitionTimeout, isEntering: boolean) => {
  if (typeof timeout === 'number') return timeout
  return isEntering ? timeout.enter : timeout.exit
}

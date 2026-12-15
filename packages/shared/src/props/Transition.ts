import type { Theme } from '../theme/themes'

/** Where a transition is: out, going in, in, or going out - or not in the tree at all. */
export type TransitionStatus = 'unmounted' | 'exited' | 'entering' | 'entered' | 'exiting'

/** How long a transition takes in milliseconds - one for both ways, or one for each. */
export type TransitionTimeout = number | { enter: number; exit: number }

/** The lifecycle callbacks every transition component takes, each told the node it moves. */
export interface TransitionCallbacks<Node = HTMLElement> {
  /** Fired before it starts to enter - the node is still in its out state. */
  onEnter?: (node: Node) => void
  /** Fired as it starts to enter. */
  onEntering?: (node: Node) => void
  /** Fired when it is in. */
  onEntered?: (node: Node) => void
  /** Fired before it starts to exit - the node is still in its in state. */
  onExit?: (node: Node) => void
  /** Fired as it starts to exit. */
  onExiting?: (node: Node) => void
  /** Fired when it is out. */
  onExited?: (node: Node) => void
}

/**
 * The own props every transition takes: when and how it moves. Each platform adds what moves (one
 * child on the web, the default slot in Vue) and the callbacks in its own form.
 */
export interface TransitionOwnProps {
  /** Whether the child is shown. Default: `false`. */
  isShown?: boolean
  /** Moves on the first render too, when shown. Default: `true`. */
  shouldAppear?: boolean
  /** Keeps the child out of the tree until it is first shown. Default: `false`. */
  shouldMountOnEnter?: boolean
  /** Takes the child out of the tree once it is out. Default: `false`. */
  shouldUnmountOnExit?: boolean
  /** How long it takes in milliseconds, in or out. Default: `theme.transitions.duration.standard`. */
  timeout?: TransitionTimeout
  /** Which of `theme.transitions.easing` it moves by. Default: `'standard'`. */
  easing?: keyof Theme['transitions']['easing']
}

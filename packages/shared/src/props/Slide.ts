import type { TransitionOwnProps } from './Transition'

/** The edge of the window the child slides in from. */
export type SlideDirection = 'up' | 'down' | 'left' | 'right'

/** Slide's own props: when and how it moves, and from where. Each platform adds the child and the callbacks. */
export interface SlideOwnProps extends TransitionOwnProps {
  /** The edge it slides in from - and out to. Mirrored in right-to-left pages. Default: `'down'`. */
  direction?: SlideDirection
}

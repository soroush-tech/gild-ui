import { isTransitionIn, type TransitionStyleContext } from './Transition'

/** How small the child of a `Grow` is while out: three quarters of its size. */
export const growOutScale = 0.75

/** The child of a `Grow`: in from a little smaller, fading as it does, and hidden while out. */
export const growStyles = ({ status, duration, easing }: TransitionStyleContext) => {
  const isIn = isTransitionIn(status)
  return {
    opacity: isIn ? 1 : 0,
    transform: isIn ? 'none' : `scale(${growOutScale})`,
    transition: `opacity ${duration}ms ${easing}, transform ${duration}ms ${easing}`,
    visibility: status === 'exited' ? ('hidden' as const) : undefined,
  }
}

import { transition } from '@umber-style/motion'
import { isTransitionIn, type TransitionStyleContext } from './Transition'

/** How small the child of a `Zoom` is while out: nothing. */
export const zoomOutScale = 0

/** The child of a `Zoom`: in from nothing and out to nothing, and hidden while out. */
export const zoomStyles = ({ status, duration, easing }: TransitionStyleContext) => ({
  transform: isTransitionIn(status) ? 'none' : `scale(${zoomOutScale})`,
  ...transition({ property: 'transform', duration, easing }),
  visibility: status === 'exited' ? ('hidden' as const) : undefined,
})

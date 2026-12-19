import { transition } from '@umber-style/motion'
import { isTransitionIn, type TransitionStyleContext } from './Transition'

/** The child of a `Fade`: in by its opacity, hidden while out, so it takes no click or focus. */
export const fadeStyles = ({ status, duration, easing }: TransitionStyleContext) => ({
  opacity: isTransitionIn(status) ? 1 : 0,
  ...transition({ property: 'opacity', duration, easing }),
  visibility: status === 'exited' ? ('hidden' as const) : undefined,
})

import type { AnimatedDriver } from './types'

/** The web runs a transition with CSS: it has no motion driver, and never loads the animation library. */
export const animated: AnimatedDriver | undefined = undefined

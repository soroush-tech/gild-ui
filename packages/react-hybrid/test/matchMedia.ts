// jsdom has no `matchMedia`: this one answers `(prefers-reduced-motion: reduce)` as `setReducedMotion`
// last said, and no other query, and tells its listeners when the answer changes.

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const listeners = new Set<() => void>()
let isReduced = false

/** Puts the stand-in on the window, for the whole run; a test of a server has none. */
export const installMatchMedia = () => {
  if (typeof window === 'undefined') return
  window.matchMedia = ((query: string) => ({
    matches: query === REDUCED_MOTION && isReduced,
    media: query,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  })) as unknown as typeof window.matchMedia
}

/** Whether the user asks for less motion, from now on; the listeners are told. */
export const setReducedMotion = (value: boolean) => {
  isReduced = value
  for (const listener of [...listeners]) listener()
}

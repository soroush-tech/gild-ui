import type { AnimatedDriver } from '../src/engine/types'

// The motion driver of the native run, in place of the binding's animated entry, which loads the
// animation library: what a style animates stays in the style the platform is given, as it is written.
export const animated: AnimatedDriver = {
  bind: () => ({
    translate: () => {},
    reduce: (style) => style,
    wrap: (component) => component,
    isAnimated: () => false,
    useValue: () => {
      throw new Error('No shared value in these tests.')
    },
    isValue: () => false,
  }),
  // The layout transition of a change of layout: its timing, a new object each time, as the library's.
  layoutTransition: (timing) => ({ ...timing }),
}

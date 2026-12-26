import { transition } from '@umber-style/motion'
import { isPropValid as isNativeProp } from '@umber-style/is-prop-valid/react-native'
import { useMediaQuery } from '@umber-style/react-native'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import { REDUCED_MOTION_QUERY } from '@gild-ui/shared/styles/Transition'

/**
 * The filter of the `View` of a transition: `blocked`, its own props, are kept from the native view, and
 * the rest reach it when a phone's views know them (`dataSet`, `testID`), not the web's elements.
 */
export const transitionViewShouldForwardProp = (blocked: readonly string[]) => {
  const shouldForwardProp = createShouldForwardProp(blocked)
  return (prop: string) => shouldForwardProp(prop, isNativeProp)
}

/** The props of the `View` of a transition that are its own, kept from the native view. */
export const transitionShouldForwardProp = transitionViewShouldForwardProp([
  'status',
  'duration',
  'easing',
])

/**
 * A style a phone can draw from a style of the web: `visibility` has no native form, so a hidden
 * view takes no touch instead (the screen reader is told by `aria-hidden`, on the view). The rest -
 * `opacity`, and `transition`, which the motion driver runs - is the same.
 */
export const toNative = <S extends { visibility?: 'hidden' }>({ visibility, ...style }: S) => ({
  ...style,
  ...(visibility && { pointerEvents: 'none' as const }),
})

/**
 * A motion key that eases nothing, for the object style of a part whose transition is a style of its
 * props: named there, it makes the binding draw an animated view from the first render, so the part
 * does not mount again (and warn) the first time its transition shows. The style after it writes the
 * real one.
 */
export const namesMotion = transition({ property: 'none', duration: 0 })

/** Whether the screen asks for less motion: a transition then ends at once, and so do its timers. */
export const useReducedMotion = () => useMediaQuery(REDUCED_MOTION_QUERY)

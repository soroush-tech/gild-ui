import { useMediaQuery } from '@umber-style/react-native'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import { REDUCED_MOTION_QUERY } from '@gild-ui/shared/styles/Transition'

/** The props of the `View` of a transition that are its own, kept from the native view. */
export const transitionShouldForwardProp = createShouldForwardProp(['status', 'duration', 'easing'])

/**
 * A style a phone can draw from a style of the web: `visibility` has no native form, so a hidden
 * view takes no touch instead (the screen reader is told by `aria-hidden`, on the view). The rest -
 * `opacity`, and `transition`, which the motion driver runs - is the same.
 */
export const toNative = <S extends { visibility?: 'hidden' }>({ visibility, ...style }: S) => ({
  ...style,
  ...(visibility && { pointerEvents: 'none' as const }),
})

/** Whether the screen asks for less motion: a transition then ends at once, and so do its timers. */
export const useReducedMotion = () => useMediaQuery(REDUCED_MOTION_QUERY)

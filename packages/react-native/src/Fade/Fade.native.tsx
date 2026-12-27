import { transition } from '@umber-style/motion'
import { View } from 'react-native'
import { styled } from '@umber-style/react-native'
import { fadeStyles } from '@gild-ui/shared/styles/Fade'
import type { TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import type { FadeProps } from '@gild-ui/react-core/Fade/Fade.types'
import { toNative, transitionShouldForwardProp } from '../transition/motion'
import { TransitionView } from '../transition/TransitionView'

// The phone's Fade, over the same props as the web's: a `View` around the child whose opacity the
// motion driver moves (its motion style is known when it is made, so it animates from the start).

const FadeRoot = styled(View, { name: 'Fade', shouldForwardProp: transitionShouldForwardProp })(
  transition({ property: 'opacity', duration: 0 }),
  (context: TransitionStyleContext) => toNative(fadeStyles(context))
)

/**
 * @description Fades one child in and out by its opacity. Out, it is hidden from touch and the screen
 * reader. A user who asked for less motion sees it change at once.
 */
export function Fade(props: Readonly<FadeProps>) {
  return <TransitionView {...props} Root={FadeRoot} extra={{}} />
}

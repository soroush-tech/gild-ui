import { transition, transitions } from '@umber-style/motion'
import { View } from 'react-native'
import { styled } from '@umber-style/react-native'
import { growOutScale, growStyles } from '@gild-ui/shared/styles/Grow'
import { isTransitionIn, type TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import type { GrowProps } from '@gild-ui/react-core/Grow/Grow.types'
import { toNative, transitionShouldForwardProp } from '../transition/motion'
import { TransitionView } from '../transition/TransitionView'

// The phone's Grow, over the same props as the web's: a `View` around the child whose opacity and
// scale the motion driver moves. A phone's transform is a list, not the web's text.

const GrowRoot = styled(View, { name: 'Grow', shouldForwardProp: transitionShouldForwardProp })(
  transitions([
    transition({ property: 'opacity', duration: 0 }),
    transition({ property: 'transform', duration: 0 }),
  ]),
  (context: TransitionStyleContext) => ({
    ...toNative(growStyles(context)),
    transform: [{ scale: isTransitionIn(context.status) ? 1 : growOutScale }],
  })
)

/**
 * @description Grows one child in from a little smaller, fading as it does, and shrinks it out. Out,
 * it is hidden from touch and the screen reader. A user who asked for less motion sees it change at
 * once.
 */
export function Grow(props: Readonly<GrowProps>) {
  return <TransitionView {...props} Root={GrowRoot} extra={{}} />
}

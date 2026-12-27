import { transition } from '@umber-style/motion'
import { View } from 'react-native'
import { styled } from '@umber-style/react-native'
import { zoomOutScale, zoomStyles } from '@gild-ui/shared/styles/Zoom'
import { isTransitionIn, type TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import type { ZoomProps } from '@gild-ui/react-core/Zoom/Zoom.types'
import { toNative, transitionShouldForwardProp } from '../transition/motion'
import { TransitionView } from '../transition/TransitionView'

// The phone's Zoom, over the same props as the web's: a `View` around the child whose scale the
// motion driver moves. A phone's transform is a list, not the web's text.

const ZoomRoot = styled(View, { name: 'Zoom', shouldForwardProp: transitionShouldForwardProp })(
  transition({ property: 'transform', duration: 0 }),
  (context: TransitionStyleContext) => ({
    ...toNative(zoomStyles(context)),
    transform: [{ scale: isTransitionIn(context.status) ? 1 : zoomOutScale }],
  })
)

/**
 * @description Zooms one child in from nothing and out to nothing. Out, it is hidden from touch and
 * the screen reader. A user who asked for less motion sees it change at once.
 */
export function Zoom(props: Readonly<ZoomProps>) {
  return <TransitionView {...props} Root={ZoomRoot} extra={{}} />
}

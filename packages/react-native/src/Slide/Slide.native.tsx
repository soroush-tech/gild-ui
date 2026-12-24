import { transition } from '@umber-style/motion'
import { Dimensions, View } from 'react-native'
import { styled } from '@umber-style/react-native'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import type { SlideDirection } from '@gild-ui/shared/props/Slide'
import { slideStyles } from '@gild-ui/shared/styles/Slide'
import { isTransitionIn, type TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import type { SlideProps } from '@gild-ui/react-core/Slide/Slide.types'
import { toNative } from '../transition/motion'
import { TransitionView } from '../transition/TransitionView'

// The phone's Slide, over the same props as the web's: a `View` around the child that the motion
// driver moves along one axis. Out, it is a whole window away from its place toward its edge, which
// is outside the window from wherever on the screen it sits (the web measures the exact distance; a
// phone's layout is not read while it renders). Right to left, the `rtl()` plugin of `configure`
// flips the move along the width, as it flips every `translateX`.

interface WindowSize {
  width: number
  height: number
}

/** The move that takes the view out of the window toward `direction`, a window's size away. */
const outOf = (direction: SlideDirection, { width, height }: WindowSize) => {
  if (direction === 'left') return { translateX: -width }
  if (direction === 'right') return { translateX: width }
  if (direction === 'up') return { translateY: -height }
  return { translateY: height }
}

const SlideRoot = styled(View, {
  name: 'Slide',
  shouldForwardProp: createShouldForwardProp(['status', 'duration', 'easing', 'direction', 'size']),
})(
  transition({ property: 'transform', duration: 0 }),
  ({
    direction,
    size,
    ...context
  }: TransitionStyleContext & { direction: SlideDirection; size: WindowSize }) => {
    const out = outOf(direction, size)
    // In its place, along the same axis, so the driver moves one value.
    const [axis] = Object.keys(out)
    return {
      ...toNative(slideStyles({ ...context, offset: '' })),
      transform: [isTransitionIn(context.status) ? { [axis]: 0 } : out],
    }
  }
)

/**
 * @description Slides one child in from an edge of the window and back out. Out, it is hidden from
 * touch and the screen reader. A user who asked for less motion sees it change at once.
 */
export function Slide({ direction = 'down', ...props }: Readonly<SlideProps>) {
  const { width, height } = Dimensions.get('window')
  return (
    <TransitionView {...props} Root={SlideRoot} extra={{ direction, size: { width, height } }} />
  )
}

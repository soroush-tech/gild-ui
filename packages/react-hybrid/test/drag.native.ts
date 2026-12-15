import { act } from '@testing-library/react'
import { call, hostsOf } from '../../react-native/vitest.react-native'
import type { DragTest } from './drag.types'

/** A finger's place on a view: the responder's event. */
const touch = (x: number, y: number) => ({ nativeEvent: { locationX: x, locationY: y } })

/** The view a drag tells its direction by: hidden, taking no touch, laid out (the last one rendered). */
const probe = () =>
  hostsOf('View').findLast(
    (props) =>
      props['aria-hidden'] === true &&
      props.pointerEvents === 'none' &&
      typeof props.onLayout === 'function'
  )

export const drag: DragTest = {
  layout: (testId, size, { isRtl = false } = {}) => {
    act(() => {
      call(testId, 'onLayout', { nativeEvent: { layout: { x: 0, y: 0, ...size } } })
      const origin = probe()
      if (origin)
        call(origin, 'onLayout', {
          nativeEvent: { layout: { x: isRtl ? size.width : 0, y: 0, width: 0, height: 0 } },
        })
    })
  },
  down: (testId, { x, y }) => {
    act(() => {
      const takes =
        call(testId, 'onStartShouldSetResponder', touch(x, y)) ||
        call(testId, 'onMoveShouldSetResponder', touch(x, y))
      if (takes) call(testId, 'onResponderGrant', touch(x, y))
    })
  },
  move: (testId, { x, y }) => {
    act(() => {
      call(testId, 'onResponderMove', touch(x, y))
    })
  },
  up: (testId, { how = 'up' } = {}) => {
    act(() => {
      call(testId, how === 'up' ? 'onResponderRelease' : 'onResponderTerminate', touch(0, 0))
    })
  },
  yields: (testId) => call(testId, 'onResponderTerminationRequest') as boolean,
}

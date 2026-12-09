import { createElement, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { LayoutEvent } from './types'
import type { DragPoint, UseDrag } from './drag.types'

/** Where a finger is on the view it touches: React Native's responder event. */
interface ResponderEvent {
  nativeEvent: { locationX: number; locationY: number }
}

const styles = StyleSheet.create({
  // At the start edge, of no size: right to left it lays out at the far side of the view.
  origin: { position: 'absolute', insetInlineStart: 0, top: 0, width: 0, height: 0 },
})

/**
 * A drag on a phone: the view is the responder of a finger that goes down on it (or moves onto it), and
 * keeps it until it lifts, a scroll around it refused; the point is the finger's place on the view, in
 * the box of its last layout. A view at its start edge tells its direction by where it lays out.
 */
export const useDrag: UseDrag = ({ isDisabled, onStart, onMove, onEnd }) => {
  const box = useRef({ width: 0, height: 0 })
  // Whether `onStart` took the finger: a drag it did not take moves and ends nothing.
  const isHeld = useRef(false)
  const [isRtl, setRtl] = useState(false)
  const pointOf = ({ nativeEvent }: ResponderEvent): DragPoint => ({
    x: nativeEvent.locationX,
    y: nativeEvent.locationY,
    ...box.current,
    isRtl,
  })
  const takesPress = () => !isDisabled
  const end = (event: ResponderEvent) => {
    if (!isHeld.current) return
    isHeld.current = false
    onEnd(event)
  }

  return {
    rootProps: {
      onLayout: ({ nativeEvent: { layout } }: LayoutEvent) => {
        box.current = { width: layout.width, height: layout.height }
      },
      onStartShouldSetResponder: takesPress,
      onMoveShouldSetResponder: takesPress,
      onResponderTerminationRequest: () => false,
      onResponderGrant: (event: ResponderEvent) => {
        isHeld.current = onStart(pointOf(event), event)
      },
      onResponderMove: (event: ResponderEvent) => {
        if (isHeld.current) onMove(pointOf(event), event)
      },
      onResponderRelease: end,
      onResponderTerminate: end,
    },
    probe: createElement(View, {
      'aria-hidden': true,
      pointerEvents: 'none',
      style: styles.origin,
      onLayout: ({ nativeEvent }: LayoutEvent) => setRtl(nativeEvent.layout.x > 0),
    }),
    isRtl: () => isRtl,
  }
}

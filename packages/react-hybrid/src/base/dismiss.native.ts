import { useEffect, useRef } from 'react'
import { BackHandler } from 'react-native'
import type { UseDismiss, UseOutsidePress } from './dismiss.types'

/** A phone has no pointer to press beside an overlay: nothing listens. */
export const useOutsidePress: UseOutsidePress = () => {}

/**
 * The back button closes the overlay, the one added last first (the platform's order), and so does the
 * screen reader's escape on its layer, both told `'escapeKey'`; with `back: false` neither does. A press
 * outside is a phone's backdrop's, not this.
 */
export const useDismiss: UseDismiss = ({ isOpen, onEscape, back = true }) => {
  const latest = useRef(onEscape)
  useEffect(() => {
    latest.current = onEscape
  })
  useEffect(() => {
    if (!isOpen || !back) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      latest.current(new Event('escapeKey'))
      return true
    })
    return () => subscription.remove()
  }, [isOpen, back])
  return {
    layerProps: back ? { onAccessibilityEscape: () => latest.current(new Event('escapeKey')) } : {},
  }
}

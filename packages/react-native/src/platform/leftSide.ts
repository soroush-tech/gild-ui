import { I18nManager } from 'react-native'

/**
 * Whether the platform lays a `left` out from the right: a right-to-left app that swaps left and right,
 * its default. A `Direction` inside a left-to-right app does not.
 */
export const isLeftMirrored = () => {
  const { isRTL, doLeftAndRightSwapInRTL } = I18nManager.getConstants()
  return isRTL && doLeftAndRightSwapInRTL
}

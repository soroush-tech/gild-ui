import { I18nManager } from 'react-native'
import type { ByLeftSide } from './leftSide.types'

/**
 * A right-to-left app lays a `left` out from the right, unless it turned the swap of left and right off
 * (`I18nManager.swapLeftAndRightInRTL(false)`); a `Direction` inside a left-to-right app does not.
 */
export const byLeftSide: ByLeftSide = (fromLeft, fromRight) => {
  const { isRTL, doLeftAndRightSwapInRTL } = I18nManager.getConstants()
  return isRTL && doLeftAndRightSwapInRTL ? fromRight : fromLeft
}

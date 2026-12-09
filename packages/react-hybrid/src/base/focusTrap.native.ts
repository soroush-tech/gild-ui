import { useCallback } from 'react'
import { AccessibilityInfo, type HostInstance } from 'react-native'
import type { UseFocusTrap } from './focusTrap.types'

/**
 * A phone's focus is the screen reader's: while it traps, the view says it is modal (`aria-modal`, which
 * iOS reads: VoiceOver leaves the views beside it alone), and the screen reader is moved into it when the
 * view comes, or the trap starts. Tab cycling, pulling focus back and restoring it have no form here.
 * Android has none a view can set on itself to keep TalkBack inside: a screen that must is a `Modal`.
 */
export const useFocusTrap: UseFocusTrap = ({ isEnabled, shouldAutoFocus, shouldTrapFocus }) => {
  // A ref that changes with the options: it is called again when they do.
  const ref = useCallback(
    (node: HTMLDivElement | null) => {
      if (isEnabled && shouldAutoFocus && node !== null)
        AccessibilityInfo.sendAccessibilityEvent(node as unknown as HostInstance, 'focus')
    },
    [isEnabled, shouldAutoFocus]
  )
  return { ref, props: { 'aria-modal': isEnabled && shouldTrapFocus } }
}

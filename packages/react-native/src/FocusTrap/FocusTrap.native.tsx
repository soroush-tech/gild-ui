import { useCallback } from 'react'
import { AccessibilityInfo, Platform, type HostInstance } from 'react-native'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { trapFocus } from '@gild-ui/shared/dom/trapFocus'
import type { FocusTrapProps } from '@gild-ui/react-core/FocusTrap/FocusTrap.types'

// The phone's FocusTrap, over the same props as the web's. A phone's focus is the screen reader's: the
// wrapper says it is modal (`aria-modal`, which iOS reads as `accessibilityViewIsModal`: VoiceOver
// leaves the views beside it alone) while it traps, and moves the screen reader into itself when it
// activates. On the web target (react-native-web) it is the web's trap, on the element. Android has no
// form a view can set on itself to keep TalkBack inside; a screen that must trap it is a `Modal`, which
// the platform traps.
const FocusTrapRoot = styled('div', { name: 'FocusTrap', label: 'FocusTrap' })({})

/**
 * @description Keeps the screen reader within its children while active, and keyboard focus on the
 * web target: moves it in on activation, and says the rest of the screen is behind it.
 */
export function FocusTrap({
  children,
  isEnabled = true,
  shouldAutoFocus = true,
  shouldTrapFocus = true,
  shouldEnforceFocus = true,
  shouldRestoreFocus = true,
  style,
  className,
  ...rest
}: Readonly<FocusTrapProps>) {
  const isWeb = Platform.OS === 'web'
  // A ref that changes with the options: React releases the trap of the last one and runs the new one.
  const trap = useCallback(
    (node: HTMLDivElement | null) => {
      if (!isEnabled || node === null) return
      if (isWeb) {
        return trapFocus(node, {
          shouldAutoFocus,
          shouldTrapFocus,
          shouldEnforceFocus,
          shouldRestoreFocus,
        })
      }
      // On a phone the ref is the native view.
      if (shouldAutoFocus) {
        AccessibilityInfo.sendAccessibilityEvent(node as unknown as HostInstance, 'focus')
      }
    },
    [isEnabled, isWeb, shouldAutoFocus, shouldTrapFocus, shouldEnforceFocus, shouldRestoreFocus]
  )
  return (
    <FocusTrapRoot
      {...rest}
      ref={trap}
      aria-modal={isEnabled && shouldTrapFocus}
      tabIndex={isWeb ? -1 : undefined}
      {...mergeOverrides({ style, className })}
    >
      {children}
    </FocusTrapRoot>
  )
}

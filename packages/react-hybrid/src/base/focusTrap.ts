import { useEffect, useRef } from 'react'
import { trapFocus } from '@gild-ui/shared/dom/trapFocus'
import type { UseFocusTrap } from './focusTrap.types'

const props = { tabIndex: -1 }

/**
 * The keyboard's trap on the web, once the element is in the page and again when an option changes:
 * focus moves in, Tab and Shift+Tab cycle at the edges, focus that escapes is pulled back, and the
 * element that had it gets it back when the trap ends. The element takes focus itself (`tabIndex={-1}`)
 * when it holds nothing that can.
 */
export const useFocusTrap: UseFocusTrap = ({
  isEnabled,
  shouldAutoFocus,
  shouldTrapFocus,
  shouldEnforceFocus,
  shouldRestoreFocus,
}) => {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!isEnabled) return
    return trapFocus(ref.current!, {
      shouldAutoFocus,
      shouldTrapFocus,
      shouldEnforceFocus,
      shouldRestoreFocus,
    })
  }, [isEnabled, shouldAutoFocus, shouldTrapFocus, shouldEnforceFocus, shouldRestoreFocus])
  return { ref, props }
}

'use client'

import { useEffect, useRef } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { trapFocus } from '@gild-ui/shared/dom/trapFocus'
import { focusTrapStyles } from '@gild-ui/shared/styles/FocusTrap'
import type { FocusTrapProps } from '@gild-ui/react-core/FocusTrap/FocusTrap.types'

// Named styled root - the trap wrapper is theme-customizable via
// `theme.components.FocusTrap.styleOverrides.root`.
const FocusTrapRoot = styled('div', { name: 'FocusTrap', label: 'FocusTrap' })(focusTrapStyles)

/**
 * @description Keeps keyboard focus within its children while active. Moves focus
 * in on activation, cycles Tab / Shift+Tab at the boundaries, pulls focus back when
 * it escapes, and restores focus to the previously focused element on deactivation.
 */
export function FocusTrap({
  children,
  isEnabled = true,
  shouldAutoFocus = true,
  shouldTrapFocus = true,
  shouldEnforceFocus = true,
  shouldRestoreFocus = true,
  className,
  style,
  ...rest
}: Readonly<FocusTrapProps>) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isEnabled) {
      return
    }
    return trapFocus(rootRef.current!, {
      shouldAutoFocus,
      shouldTrapFocus,
      shouldEnforceFocus,
      shouldRestoreFocus,
    })
  }, [isEnabled, shouldAutoFocus, shouldEnforceFocus, shouldRestoreFocus, shouldTrapFocus])

  return (
    <FocusTrapRoot style={style} className={className} {...rest} ref={rootRef} tabIndex={-1}>
      {children}
    </FocusTrapRoot>
  )
}

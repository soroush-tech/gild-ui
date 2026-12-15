'use client'

import { BaseView, useFocusTrap } from '../base'
import { mergeOverrides } from '../style/overrides'
import { styled, type StyledRoot } from '../style/styled'
import { focusTrapStyles } from './FocusTrap.styles'
import type { FocusTrapProps } from '../../../react/src/FocusTrap/FocusTrap.types'

// The trap's root, which a theme styles with `theme.components.FocusTrap.styleOverrides.root`.
const FocusTrapRoot = styled(BaseView, { name: 'FocusTrap', label: 'FocusTrap' })(
  focusTrapStyles
) as unknown as StyledRoot<Record<string, unknown>>

/**
 * Keeps focus within its children while active. On the web, keyboard focus: it moves in on activation,
 * cycles Tab and Shift+Tab at the edges, is pulled back when it escapes, and goes back to the element
 * that had it when the trap ends. On a phone, the screen reader's: it moves in, and the rest of the
 * screen is said to be behind it. Its props are `@gild-ui/react`'s.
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
  const { ref, props } = useFocusTrap({
    isEnabled,
    shouldAutoFocus,
    shouldTrapFocus,
    shouldEnforceFocus,
    shouldRestoreFocus,
  })
  return (
    <FocusTrapRoot {...rest} {...props} ref={ref} {...mergeOverrides({ style, className })}>
      {children}
    </FocusTrapRoot>
  )
}

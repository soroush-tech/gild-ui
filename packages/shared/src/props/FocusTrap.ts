import type { ComponentConfig } from '../theme/themes'

/** FocusTrap's own props. Each platform adds the content, `style` and `className`. */
export interface FocusTrapOwnProps {
  /** When false, focus is neither moved nor trapped (e.g. a non-top modal). */
  isEnabled?: boolean
  /** Move focus into the trap when it activates. */
  shouldAutoFocus?: boolean
  /** Keep Tab / Shift+Tab cycling within the trap. */
  shouldTrapFocus?: boolean
  /** Pull focus back inside whenever it escapes the trap (e.g. a click outside). */
  shouldEnforceFocus?: boolean
  /** Restore focus to the previously focused element when the trap deactivates. */
  shouldRestoreFocus?: boolean
}

/** The resolved props FocusTrap's styled elements receive - what `ownerState` exposes. */
export type FocusTrapOwnerState = Record<string, unknown>

/** The slots of FocusTrap a theme can style with `styleOverrides`. */
export type FocusTrapSlot = 'root'

/** What `theme.components.FocusTrap` takes. */
export type FocusTrapThemeConfig = ComponentConfig<FocusTrapOwnerState, FocusTrapSlot>

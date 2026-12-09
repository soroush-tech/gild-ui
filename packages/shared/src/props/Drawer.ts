import type { ComponentConfig } from '../theme/themes'
import type { PaperElevation } from './Paper'

/** The edge of the window a drawer slides in from. */
export type DrawerAnchor = 'left' | 'right' | 'top' | 'bottom'

/** Why the drawer closed: the Escape key, or any other dismissal (a click outside, its toggle). */
export type DrawerCloseReason = 'escapeKey' | 'dismiss'

/** What a `DrawerToggle` does to its drawer. */
export type DrawerToggleAction = 'toggle' | 'show' | 'hide'

/** Drawer's own props. Each platform adds the content, the close listener, `style` and `className`. */
export interface DrawerOwnProps {
  /** The element id a `DrawerToggle`'s `drawer` names. */
  id: string
  /**
   * Open state, for controlled use with JavaScript. Leave it out and the drawer opens and
   * closes from its `DrawerToggle` alone - which also works with JavaScript disabled.
   */
  isOpen?: boolean
  /** Edge the drawer slides in from. Default: 'left'. */
  anchor?: DrawerAnchor
  /** Shadow depth of the panel (0-24), forwarded to Paper. Default: 16. */
  elevation?: PaperElevation
  /** Slide duration in milliseconds. Default: 225. */
  transitionDuration?: number
  /** Dim the page behind the open drawer. Default: true. */
  hasBackdrop?: boolean
  /** With JavaScript: lock body scroll while open. Default: true. */
  shouldLockScroll?: boolean
  /** With JavaScript: move focus into the drawer when it opens. Default: true. */
  shouldAutoFocus?: boolean
  /** With JavaScript: keep Tab cycling within the open drawer. Default: true. */
  shouldTrapFocus?: boolean
  /** With JavaScript: return focus to where it was when the drawer closes. Default: true. */
  shouldRestoreFocus?: boolean
}

/** DrawerToggle's own props: which drawer it opens and closes, and how. Each platform adds the Button's. */
export interface DrawerToggleOwnProps {
  /** The `id` of the `Drawer` this button opens and closes. */
  drawer: string
  /** What a click does to the drawer. Default: 'toggle'. */
  action?: DrawerToggleAction
}

/** The resolved props Drawer's styled elements receive - what `ownerState` exposes. */
export type DrawerOwnerState = Record<string, unknown>

/** The slots of Drawer a theme can style with `styleOverrides`. */
export type DrawerSlot = 'root'

/** What `theme.components.Drawer` takes. */
export type DrawerThemeConfig = ComponentConfig<DrawerOwnerState, DrawerSlot>

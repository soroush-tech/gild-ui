import type { ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { ComponentConfig, Theme } from '../theme/themes'

export type ModalCloseReason = 'escapeKey' | 'backdropClick'

export type ModalScroll = 'paper' | 'body'

export interface ModalProps {
  /** If true, the modal is shown. */
  isOpen: boolean
  /** A single content element. */
  children: ReactNode
  /** Fired on Escape (top modal only) or backdrop click. */
  onClose?: (event: Event | React.SyntheticEvent, reason: ModalCloseReason) => void
  /** Render the dimmed backdrop. Default: true. */
  hasBackdrop?: boolean
  /** Keep the children mounted while closed. Default: false. */
  shouldKeepMounted?: boolean
  /** Portal the modal into `portalContainer`. Default: true. */
  shouldUsePortal?: boolean
  /** Portal target, or a function returning one. Defaults to the document body. */
  portalContainer?: HTMLElement | (() => HTMLElement | null) | null
  /** Lock body scroll while open. Default: true. */
  shouldLockScroll?: boolean
  /** Skip `aria-hidden` on background content - for non-modal popovers whose trigger stays focused. Default: false. */
  disableAriaHidden?: boolean
  /** Move focus into the modal on open. Default: true. */
  shouldAutoFocus?: boolean
  /** Trap Tab focus within the modal. Default: true. */
  shouldTrapFocus?: boolean
  /** Pull focus back into the modal whenever it escapes. Default: true. */
  shouldEnforceFocus?: boolean
  /** Restore focus to the trigger on close. Default: true. */
  shouldRestoreFocus?: boolean
  /** How long content scrolls: within the content (`'paper'`) or the whole root (`'body'`). Default: 'paper'. */
  scroll?: ModalScroll
  /** Stacking layer from `theme.zOrder`. Default: 'modal'. */
  layer?: keyof Theme['zOrder']
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  className?: string
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<ModalSlot>
}

/** The resolved props Modal's styled elements receive - what `ownerState` exposes. */
export type ModalOwnerState = Record<string, unknown>

/** The slots of Modal a theme can style with `styleOverrides`. */
export type ModalSlot = 'root'

/** What `theme.components.Modal` takes. */
export type ModalThemeConfig = ComponentConfig<ModalOwnerState, ModalSlot>

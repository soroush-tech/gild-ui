import type { ComponentConfig, Theme } from '../theme/themes'
import type { PaperElevation } from './Paper'
import type { PortalContainer } from './Portal'

/** A vertical point of a rect: a keyword, or pixels from its top. */
export type PopoverVerticalOrigin = 'top' | 'center' | 'bottom' | number

/** A horizontal point of a rect: a keyword, or pixels from its start side. */
export type PopoverHorizontalOrigin = 'left' | 'center' | 'right' | number

/** A point of a rect: the anchor's, or the popover's own. */
export interface PopoverOrigin {
  vertical: PopoverVerticalOrigin
  horizontal: PopoverHorizontalOrigin
}

/** Which anchor a popover is placed against: its element, a point, or none. */
export type PopoverReference = 'anchorEl' | 'anchorPosition' | 'none'

/** A point in the window, in pixels from its top and its left. */
export interface PopoverPosition {
  top: number
  left: number
}

/** The element a popover is placed against, or a function that returns it. */
export type PopoverAnchorEl = HTMLElement | (() => HTMLElement | null) | null

/** What a popover's `action` gives: imperative actions. */
export interface PopoverActions {
  /** Recomputes the popover's position against its anchor. */
  updatePosition: () => void
}

/**
 * Popover's own props. Each platform adds the content, the close listener, `action`, `slotProps`,
 * `style` and `className`.
 */
export interface PopoverOwnProps {
  /** If true, the popover is shown. */
  open: boolean
  /** An element, or a function returning one, used to position the popover. */
  anchorEl?: PopoverAnchorEl
  /** Which anchor to position against. Default: `'anchorEl'`. */
  anchorReference?: PopoverReference
  /** Client coordinates used when `anchorReference` is `'anchorPosition'`. */
  anchorPosition?: PopoverPosition
  /** The point on the anchor the popover attaches to. `left` and `right` are its start and end sides, and a number is measured from the start: in a right-to-left page the placement is the mirror. Default: `{ vertical: 'top', horizontal: 'left' }`. */
  anchorOrigin?: PopoverOrigin
  /** The point on the popover that meets the anchor, read as `anchorOrigin` is. Default: `{ vertical: 'top', horizontal: 'left' }`. */
  transformOrigin?: PopoverOrigin
  /** Shadow depth of the surface. Default: 8. */
  elevation?: PaperElevation
  /** Minimum gap from the viewport edge as a spacing token (resolved against `theme.space`, e.g. `2` -> 16px); `null` disables clamping/flipping. Default: `2`. */
  marginThreshold?: Exclude<keyof Theme['space'], 'auto'> | null
  /** Portal target passed to the underlying Modal. */
  container?: PortalContainer
  /** Render the dimmed backdrop. Default: false (an invisible click-away layer via the Modal root). */
  hasBackdrop?: boolean
  /** Disable body scroll-lock. When true, the popover re-positions on scroll. Default: false. */
  disableScrollLock?: boolean
  /** Skip `aria-hidden` on background content - for non-modal popovers whose trigger stays focused. Default: false. */
  disableAriaHidden?: boolean
  /** Move focus into the popover on open. Default: true. */
  shouldAutoFocus?: boolean
  /** Trap Tab focus within the popover. Default: true. */
  shouldTrapFocus?: boolean
  /** Pull focus back whenever it escapes. Default: true. */
  shouldEnforceFocus?: boolean
  /** Restore focus to the trigger on close. Default: true. */
  shouldRestoreFocus?: boolean
  /** Keep the content mounted while closed. Default: false. */
  shouldKeepMounted?: boolean
  /** Stacking layer from `theme.zOrder`. Default: 'modal'. */
  layer?: keyof Theme['zOrder']
}

/** The resolved props Popover's styled elements receive - what `ownerState` exposes. */
export type PopoverOwnerState = Record<string, unknown>

/** The slots of Popover a theme can style with `styleOverrides`. */
export type PopoverSlot = 'root' | 'positioner'

/** What `theme.components.Popover` takes. */
export type PopoverThemeConfig = ComponentConfig<PopoverOwnerState, PopoverSlot>

import type { RefObject, SyntheticEvent } from 'react'

// The declaration of the seam that closes an overlay from outside it: its web file and its `.native`
// file are both annotated with these types.

/** What a close from outside is told of: the key or the press on the web, an event of its own on a phone. */
export type DismissEvent = Event | SyntheticEvent

/** How an open overlay is closed from outside it. */
export interface DismissOptions {
  /** Whether it is open: only an open overlay listens. */
  isOpen: boolean
  /**
   * Called on Escape, on the web, for the overlay opened last of those open; on a phone, on the back
   * button (the one added last first) and the screen reader's escape (VoiceOver's two-finger scrub), when `back`.
   */
  onEscape: (event: DismissEvent) => void
  /** Called on a press anywhere outside `insideRef`, on the web; a phone has none. */
  onOutsidePress?: (event: DismissEvent) => void
  /** The element a press inside of is no press outside: what the `ref` of a base element holds. */
  insideRef?: RefObject<unknown>
  /** Whether a phone's back button and the screen reader's escape close it. Default: `true`. */
  back?: boolean
}

/** What the overlay's layer is given: the screen reader's escape on a phone, nothing on the web. */
export interface DismissBinding {
  layerProps: { onAccessibilityEscape?: () => void }
}

/**
 * Closes an open overlay from outside it. One stack on each platform, so nested overlays close one at a
 * time: on the web, Escape closes the overlay opened last; on a phone, the back button does (the platform
 * calls its listeners from the last added).
 */
export type UseDismiss = (options: DismissOptions) => DismissBinding

/** What a press outside an element is listened for with. */
export interface OutsidePressOptions {
  /** Whether it listens. */
  isEnabled: boolean
  /** The element a press inside of is no press outside: what the `ref` of a base element holds. */
  insideRef: RefObject<unknown>
  /** Called with the press. */
  onPress: (event: DismissEvent) => void
}

/** Calls `onPress` on a press anywhere outside an element, on the web (`pointerdown`); nothing on a phone, which has no pointer to press beside an overlay. */
export type UseOutsidePress = (options: OutsidePressOptions) => void

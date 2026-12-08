import type { Ref } from 'react'
import type { FocusTrapOwnProps } from '@gild-ui/shared/props/FocusTrap'

// The declaration of the seam that keeps focus inside an element: its web file and its `.native` file are
// both annotated with these types.

/** How a trap behaves: the props of `FocusTrap`, each resolved. */
export type FocusTrapOptions = Required<FocusTrapOwnProps>

/** What the element that traps is given: its ref, and the props the platform needs on it. */
export interface FocusTrapBinding {
  /** The element's ref: the trap starts once it holds the element. */
  ref: Ref<HTMLDivElement>
  /** `tabIndex` on the web, so the element can hold focus itself; `aria-modal` on a phone. */
  props: { tabIndex?: number; 'aria-modal'?: boolean }
}

/**
 * Keeps focus inside an element while `isEnabled`: the keyboard's on the web (in, Tab and Shift+Tab
 * cycling, pulled back, restored), the screen reader's on a phone (moved in, the rest of the screen said
 * to be behind it).
 */
export type UseFocusTrap = (options: FocusTrapOptions) => FocusTrapBinding

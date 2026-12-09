import type { ReactNode } from 'react'

// The declaration of the seam that describes an element by a text of another's: its web file and its
// `.native` file are both annotated with these types.

/** What describes the child, and how. */
export interface DescribeChildOptions {
  /** The id of the element that describes it while shown (a tooltip's). */
  id: string
  /** The id the persistent copy of the text takes, on the web. */
  descriptionId: string
  /** The child's own description (`aria-describedby`), kept first. */
  own?: string
  /** The text that describes it. */
  text: ReactNode
  /** Whether the element that describes it is shown. */
  isShown: boolean
  /** Whether it is described the whole time, by a copy of the text that is always there. */
  isPersistent: boolean
}

/** What the child is given, and what is rendered beside it. */
export interface ChildDescription {
  /** `aria-describedby` on the web; `accessibilityHint` (a text alone) on a phone. */
  childProps: { 'aria-describedby'?: string; accessibilityHint?: string }
  /** The persistent copy of the text, hidden but to the screen reader, on the web; nothing on a phone. */
  element: ReactNode
}

/**
 * Describes a child by a text. On the web its `aria-describedby` points at the element that shows it
 * while shown, or at a hidden copy that is always there; on a phone, which has no `aria-describedby`,
 * a text is its hint, read after its name, the whole time, and anything else does not describe it.
 */
export type DescribeChild = (options: DescribeChildOptions) => ChildDescription

/** The role a phone's screen reader is told for a role of the web: the roles it lacks as the nearest it has. */
export type NativeRole = (role: string | undefined) => string | undefined

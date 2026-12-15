import type { ElementType, ReactNode } from 'react'
import type { Base, BaseViewProps } from './types'

// The declaration of the seam that folds content under a summary: its web file and its `.native` file
// are both annotated with these types.

/** What a disclosure gives the elements it is made of: the root, the summary and the content that folds. */
export interface Disclosure {
  /** Whether it is open: on the web the prop it was given (the browser folds it itself), on a phone its own state. */
  isOpen: boolean
  /** The props of the root: on the web a `details`, open as it was given. */
  rootProps: { as?: ElementType; open?: boolean }
  /** The props of the summary: on the web a `summary`; on a phone a button that folds and opens it, with its `aria-expanded`. */
  summaryProps: { as?: ElementType; 'aria-expanded'?: boolean; onClick?: () => void }
  /** The content that folds: as it is on the web, where the `details` folds it; in a `Collapse` on a phone. */
  content: (children: ReactNode) => ReactNode
}

/**
 * Content that folds under a summary, open at first as `isOpen` says, and again whenever it changes; the
 * reader folds and opens it. On the web a `details` and its `summary`, which fold with scripts off; on a
 * phone a pressable summary over a `Collapse`.
 */
export type UseDisclosure = (isOpen: boolean) => Disclosure

/** The element of a summary: on the web a view (its tag the `summary` of `summaryProps`), on a phone the platform's pressable, which reports its press. */
export type BaseSummaryComponent = Base<BaseViewProps>

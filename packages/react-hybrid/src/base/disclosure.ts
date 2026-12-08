import { BaseView } from './View'
import type { BaseSummaryComponent, UseDisclosure } from './disclosure.types'

/**
 * Content that folds under a summary, on the web: a `details`, open as `isOpen` says (and again when it
 * changes), and its `summary`. The browser folds and opens it, so it works with scripts off.
 */
export const useDisclosure: UseDisclosure = (isOpen) => ({
  isOpen,
  rootProps: { as: 'details', open: isOpen },
  summaryProps: { as: 'summary' },
  content: (children) => children,
})

/** The element of a summary, on the web: a view, which `summaryProps` makes a `summary`. */
export const BaseSummary: BaseSummaryComponent = BaseView

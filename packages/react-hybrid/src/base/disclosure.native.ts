import { createElement, useState } from 'react'
import { Collapse } from '../Collapse'
import { BasePressable } from './Pressable'
import type { BaseSummaryComponent, UseDisclosure } from './disclosure.types'

/**
 * Content that folds under a summary, on a phone, which has no `details`: the summary is a button that
 * folds and opens it (`aria-expanded`), over a `Collapse` of the content. It opens as `isOpen` says, and
 * again whenever it changes, as a `details` does.
 */
export const useDisclosure: UseDisclosure = (isOpen) => {
  const [open, setOpen] = useState(isOpen)
  const [given, setGiven] = useState(isOpen)
  if (given !== isOpen) {
    setGiven(isOpen)
    setOpen(isOpen)
  }
  return {
    isOpen: open,
    rootProps: {},
    summaryProps: { 'aria-expanded': open, onClick: () => setOpen(!open) },
    content: (children) => createElement(Collapse, { isShown: open }, children),
  }
}

/** The element of a summary, on a phone: the platform's pressable itself, so its styles follow the press. */
export const BaseSummary = BasePressable as BaseSummaryComponent

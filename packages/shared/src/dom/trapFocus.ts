import type { FocusTrapOwnProps } from '../props/FocusTrap'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function getFocusable(node: HTMLElement): HTMLElement[] {
  // A node can match the selector yet be untabbable (e.g. `<button tabindex="-1">`),
  // so drop anything pulled out of the sequential tab order.
  return Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.tabIndex >= 0
  )
}

/** Move focus to the first focusable descendant, or the node itself when there is none. */
function focusFirst(node: HTMLElement) {
  const [first] = getFocusable(node)
  ;(first ?? node).focus()
}

/** How a trap behaves: the props of `FocusTrap` but `isEnabled`, each `true` when it is not given. */
export type FocusTrapOptions = Omit<FocusTrapOwnProps, 'isEnabled'>

/**
 * Keeps keyboard focus within `node` until the returned function is called: moves focus in, cycles Tab
 * and Shift+Tab at the boundaries, pulls focus back when it escapes, and gives focus back to the element
 * that had it before. It is the behavior of `FocusTrap` on every platform that has a document.
 */
export function trapFocus(node: HTMLElement, options: FocusTrapOptions): () => void {
  const {
    shouldAutoFocus = true,
    shouldTrapFocus = true,
    shouldEnforceFocus = true,
    shouldRestoreFocus = true,
  } = options
  const doc = node.ownerDocument
  const previouslyFocused = doc.activeElement
  if (shouldAutoFocus) {
    focusFirst(node)
  }

  const handleFocusIn = (event: FocusEvent) => {
    if (!(event.target instanceof Node && node.contains(event.target))) {
      focusFirst(node)
    }
  }
  if (shouldEnforceFocus) {
    doc.addEventListener('focusin', handleFocusIn)
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!shouldTrapFocus || event.key !== 'Tab') {
      return
    }
    const focusable = getFocusable(node)
    if (focusable.length === 0) {
      event.preventDefault()
      return
    }
    const first = focusable[0]
    const last = focusable.at(-1)
    const active = doc.activeElement
    if (event.shiftKey && active === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first?.focus()
    }
  }
  node.addEventListener('keydown', handleKeyDown)

  return () => {
    doc.removeEventListener('focusin', handleFocusIn)
    node.removeEventListener('keydown', handleKeyDown)
    if (shouldRestoreFocus && previouslyFocused instanceof HTMLElement) {
      previouslyFocused.focus()
    }
  }
}

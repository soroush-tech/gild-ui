import { useEffect, useRef, useState } from 'react'
import type { PanelToggleProps, UsePopoverPanel } from './popoverPanel.types'

/** The button's `popovertarget` and `popovertargetaction`, which the browser acts on with no script. */
export const panelToggleProps: PanelToggleProps = (panel, action, onClick) => ({
  popoverTarget: panel,
  popoverTargetAction: action,
  onClick,
})

/**
 * Follows the browser's state of the popover (its toggle buttons, Escape and a press outside change
 * it), tells `onClose` why it closed (Escape, read as it is pressed, or a dismissal), shows and hides
 * it for `isOpen`, and locks the scroll of the page while it is shown.
 */
export const usePopoverPanel: UsePopoverPanel = (_id, { isOpen, onClose, shouldLockScroll }) => {
  const panelRef = useRef<HTMLElement>(null)
  const [isShown, setIsShown] = useState(false)
  const isShownRef = useRef(false)
  const isClosingByProp = useRef(false)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const panel = panelRef.current!
    let isEscaped = false
    const handleKeyDown = (event: KeyboardEvent) => {
      isEscaped = event.key === 'Escape' && isShownRef.current
    }
    const handleToggle = (event: Event) => {
      const open = (event as ToggleEvent).newState === 'open'
      isShownRef.current = open
      setIsShown(open)
      if (!open && !isClosingByProp.current)
        onCloseRef.current?.(event, isEscaped ? 'escapeKey' : 'dismiss')
      isClosingByProp.current = false
      isEscaped = false
    }
    const doc = panel.ownerDocument
    doc.addEventListener('keydown', handleKeyDown, true)
    panel.addEventListener('toggle', handleToggle)
    return () => {
      doc.removeEventListener('keydown', handleKeyDown, true)
      panel.removeEventListener('toggle', handleToggle)
    }
  }, [])

  // `isOpen` shows or hides the popover. The browser tells `toggle` after the call returns, so the new
  // state is kept here at once: a quick change back is not lost.
  useEffect(() => {
    if (isOpen === undefined || isOpen === isShownRef.current) return
    const panel = panelRef.current!
    // Without the Popover API (Safari before 17, Firefox before 125) the panel stays closed.
    if (typeof panel.showPopover !== 'function') return
    isShownRef.current = isOpen
    if (isOpen) panel.showPopover()
    else {
      isClosingByProp.current = true
      panel.hidePopover()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isShown || !shouldLockScroll) return
    const { body } = panelRef.current!.ownerDocument
    const previous = body.style.overflow
    body.style.overflow = 'hidden'
    return () => {
      body.style.overflow = previous
    }
  }, [isShown, shouldLockScroll])

  return { isShown, panelProps: { ref: panelRef, popover: 'auto' }, dismiss: () => {} }
}

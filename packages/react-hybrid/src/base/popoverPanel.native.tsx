import { useEffect, useRef, useState } from 'react'
import type { DrawerToggleAction } from '@gild-ui/shared/props/Drawer'
import { useDismiss } from './dismiss'
import type { PanelToggleProps, UsePopoverPanel } from './popoverPanel.types'

// A phone has no `popovertarget`: a toggle finds its panel by its `id` here. Each panel registers what a
// toggle does to it while it is mounted.
const panels = new Map<string, (action: DrawerToggleAction, event: unknown) => void>()

/** A press that finds the panel by its id, after the button's own `onClick`. */
export const panelToggleProps: PanelToggleProps = (panel, action, onClick) => ({
  onClick: (event: never) => {
    onClick?.(event)
    panels.get(panel)?.(action, event)
  },
})

/**
 * The panel's own state on a phone: registered by its `id` for its toggles, shown and hidden for
 * `isOpen` (which tells `onClose` nothing), closed by the back button (`'escapeKey'`) and a press
 * outside or a toggle (`'dismiss'`).
 */
export const usePopoverPanel: UsePopoverPanel = (id, { isOpen, onClose }) => {
  const [isShown, setIsShown] = useState(isOpen ?? false)
  const [lastIsOpen, setLastIsOpen] = useState(isOpen)
  if (isOpen !== lastIsOpen) {
    setLastIsOpen(isOpen)
    if (isOpen !== undefined) setIsShown(isOpen)
  }
  const close = (event: unknown, reason: 'escapeKey' | 'dismiss') => {
    setIsShown(false)
    onClose?.(event as Event, reason)
  }
  const toggle = (action: DrawerToggleAction, event: unknown) => {
    const next = action === 'toggle' ? !isShown : action === 'show'
    if (isShown && !next) close(event, 'dismiss')
    else setIsShown(next)
  }
  const latest = useRef({ toggle, close })
  useEffect(() => {
    latest.current = { toggle, close }
  })
  useEffect(() => {
    panels.set(id, (action, event) => latest.current.toggle(action, event))
    return () => {
      panels.delete(id)
    }
  }, [id])
  useDismiss({ isOpen: isShown, onEscape: (event) => latest.current.close(event, 'escapeKey') })
  return {
    isShown,
    panelProps: {},
    dismiss: (event) => latest.current.close(event, 'dismiss'),
  }
}

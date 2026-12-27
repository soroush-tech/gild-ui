'use client'

import { useEffect, useRef, useState } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { drawerPanelStyles, drawerShouldForwardProp } from '@gild-ui/shared/styles/Drawer'
import type { DrawerAnchor } from '@gild-ui/shared/props/Drawer'
import { Paper } from '../Paper'
import { FocusTrap } from '../FocusTrap'
import type { DrawerProps } from '@gild-ui/react-core/Drawer/Drawer.types'

export type {
  DrawerAnchor,
  DrawerCloseReason,
  DrawerProps,
} from '@gild-ui/react-core/Drawer/Drawer.types'

interface DrawerPanelProps {
  anchor: DrawerAnchor
  duration: number
  hasBackdrop: boolean
}

// The `popover` element, pinned to one edge (see `drawerPanelStyles`).
const DrawerPanel = styled('div', {
  name: 'Drawer',
  label: 'Drawer',
  shouldForwardProp: drawerShouldForwardProp,
})<DrawerPanelProps>(drawerPanelStyles)

/**
 * @description A panel that slides in from a screen edge. It is an HTML `popover`: a
 * `DrawerToggle` opens it, and Escape or a click outside closes it - all without JavaScript,
 * so it works on a prerendered page with scripts off. With JavaScript it can be controlled with
 * `isOpen` / `onClose`, and it moves focus in, traps Tab and locks scroll while open.
 */
export function Drawer({
  id,
  children,
  isOpen,
  onClose,
  anchor = 'left',
  elevation = 16,
  transitionDuration = 225,
  hasBackdrop = true,
  shouldLockScroll = true,
  shouldAutoFocus = true,
  shouldTrapFocus = true,
  shouldRestoreFocus = true,
  className,
  style,
  ...rest
}: Readonly<DrawerProps>) {
  const panelRef = useRef<HTMLDivElement>(null)
  const [isShown, setIsShown] = useState(false)
  const isShownRef = useRef(false)
  const closingByProp = useRef(false)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  // Follow the browser's own open state: the toggle button, Escape and light dismiss change it.
  useEffect(() => {
    const panel = panelRef.current!
    let escaped = false
    const handleKeyDown = (event: KeyboardEvent) => {
      escaped = event.key === 'Escape' && isShownRef.current
    }
    const handleToggle = (event: Event) => {
      const open = (event as ToggleEvent).newState === 'open'
      isShownRef.current = open
      setIsShown(open)
      if (!open && !closingByProp.current) {
        onCloseRef.current?.(event, escaped ? 'escapeKey' : 'dismiss')
      }
      closingByProp.current = false
      escaped = false
    }
    const doc = panel.ownerDocument
    doc.addEventListener('keydown', handleKeyDown, true)
    panel.addEventListener('toggle', handleToggle)
    return () => {
      doc.removeEventListener('keydown', handleKeyDown, true)
      panel.removeEventListener('toggle', handleToggle)
    }
  }, [])

  // Controlled use: `isOpen` shows or hides the popover. The browser fires `toggle` after the
  // call returns, so the new state is recorded here at once - a quick change back is not lost.
  useEffect(() => {
    if (isOpen === undefined || isOpen === isShownRef.current) return
    const panel = panelRef.current!
    // Without the Popover API (jsdom, Safari before 17, Firefox before 125) there is nothing to
    // call: the drawer stays closed instead of throwing.
    if (typeof panel.showPopover !== 'function') return
    isShownRef.current = isOpen
    if (isOpen) {
      panel.showPopover()
    } else {
      closingByProp.current = true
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

  return (
    <DrawerPanel
      {...rest}
      ref={panelRef}
      id={id}
      popover="auto"
      anchor={anchor}
      duration={transitionDuration}
      hasBackdrop={hasBackdrop}
      style={style}
      className={className}
    >
      <Paper elevation={elevation} width="100%" height="100%" overflow="auto">
        <FocusTrap
          isEnabled={isShown}
          shouldAutoFocus={shouldAutoFocus}
          shouldTrapFocus={shouldTrapFocus}
          shouldEnforceFocus={false}
          shouldRestoreFocus={shouldRestoreFocus}
        >
          {children}
        </FocusTrap>
      </Paper>
    </DrawerPanel>
  )
}

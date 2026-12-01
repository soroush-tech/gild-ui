'use client'

import { styled } from '../style/styled'
import { mergeOverrides } from '#overrides'
import type { ModalProps, ModalScroll } from './Modal.types'
import { type Theme } from '../theme/themes'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import { View } from '../View'
import { Portal } from '../Portal'
import { Backdrop } from '../Backdrop'
import { FocusTrap } from '../FocusTrap'
import { useModal } from './useModal'

const shouldForwardProp = createShouldForwardProp(['scroll', 'layer'])

const ModalRoot = styled(View, { name: 'Modal', label: 'Modal', shouldForwardProp })<{
  scroll: ModalScroll
  layer: keyof Theme['zOrder']
}>(({ theme, scroll, layer }) => ({
  position: 'fixed',
  inset: 0,
  zIndex: theme.zOrder[layer],
  display: 'flex',
  // The Backdrop is `position: fixed`, so it stays a full-viewport scrim and is
  // unaffected by this flex layout regardless of scroll mode.
  ...(scroll === 'paper'
    ? // Centre the content; it scrolls within the consumer's surface.
      { alignItems: 'center', justifyContent: 'center' }
    : // The root itself scrolls. `margin: auto` centres short content but collapses
      // instead of clipping when the content is taller than the viewport.
      {
        flexDirection: 'column',
        overflowY: 'auto',
        '& > :not([aria-hidden="true"])': { margin: 'auto' },
      }),
}))

/**
 * @description Accessible overlay primitive: portals its content, dims the page,
 * traps focus, locks scroll, and closes on Escape or backdrop click. The base for
 * higher-level overlays such as Drawer.
 */
export function Modal({
  isOpen,
  children,
  onClose,
  hasBackdrop = true,
  shouldKeepMounted = false,
  shouldUsePortal = true,
  portalContainer,
  shouldLockScroll = true,
  disableAriaHidden = false,
  shouldAutoFocus = true,
  shouldTrapFocus = true,
  shouldEnforceFocus = true,
  shouldRestoreFocus = true,
  scroll = 'paper',
  layer = 'modal',
  style,
  className,
  slotProps,
}: Readonly<ModalProps>) {
  const { getRootProps, getBackdropProps } = useModal({
    isOpen,
    onClose,
    container: portalContainer,
    disableScrollLock: !shouldLockScroll,
    disableAriaHidden,
  })

  if (!shouldKeepMounted && !isOpen) {
    return null
  }

  // `open` is meant for a Backdrop transition we don't use; drop it from the DOM props.
  const { open: _open, ...backdropProps } = getBackdropProps()

  const content = (
    <ModalRoot
      scroll={scroll}
      layer={layer}
      {...getRootProps()}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      {hasBackdrop ? <Backdrop {...backdropProps} /> : null}
      <FocusTrap
        isEnabled={isOpen}
        shouldAutoFocus={shouldAutoFocus}
        shouldTrapFocus={shouldTrapFocus}
        shouldEnforceFocus={shouldEnforceFocus}
        shouldRestoreFocus={shouldRestoreFocus}
      >
        {children}
      </FocusTrap>
    </ModalRoot>
  )

  return shouldUsePortal ? <Portal container={portalContainer}>{content}</Portal> : content
}

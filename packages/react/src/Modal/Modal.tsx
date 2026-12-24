'use client'

import { styled } from '@gild-ui/react-core/style/styled'
import type { ModalProps, ModalScroll } from '@gild-ui/react-core/Modal/Modal.types'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { modalRootStyles, modalShouldForwardProp } from '@gild-ui/shared/styles/Modal'
import { View } from '@gild-ui/react-core/View'
import { Portal } from '../Portal'
import { Backdrop } from '../Backdrop'
import { FocusTrap } from '../FocusTrap'
import { useModal } from './useModal'

const ModalRoot = styled(View, {
  name: 'Modal',
  label: 'Modal',
  shouldForwardProp: modalShouldForwardProp,
})<{
  scroll: ModalScroll
  layer: keyof Theme['zOrder']
}>(modalRootStyles)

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
  ...rest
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
      {...rest}
      scroll={scroll}
      layer={layer}
      {...getRootProps()}
      style={style}
      className={className}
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

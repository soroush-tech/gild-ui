'use client'

import type { ComponentType } from 'react'
import { modalShouldForwardProp } from '@gild-ui/shared/styles/Modal'
import { Backdrop } from '../Backdrop'
import { ModalLayer, type DismissEvent } from '../base'
import { StyleSheet } from '../engine/styleEngine'
import { FocusTrap } from '../FocusTrap'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { View } from '../View'
import { modalBackdropStyles, modalContentStyles, modalRootStyles } from './Modal.styles'
import { useModal } from './useModal'
import type { ModalCloseReason, ModalProps } from '../../../react/src/Modal/Modal.types'

const ModalRoot = styled(View, {
  name: 'Modal',
  label: 'Modal',
  shouldForwardProp: modalShouldForwardProp,
})(modalRootStyles) as unknown as ComponentType<Record<string, unknown>>

const sheet = StyleSheet.create({ ...modalBackdropStyles, content: modalContentStyles })

/**
 * An accessible overlay: its content over the page, dimmed by a backdrop, the focus kept in it, closed
 * on Escape (a phone's back button) and on a press of the backdrop. On the web it is portaled, locks
 * the page's scroll and hides the page from the screen reader; on a phone it is the platform's own
 * modal, which keeps the screen reader inside. Its props are `@gild-ui/react`'s.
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
  // One close for both parts: the web's Escape and backdrop, a phone's back button too.
  const close = (event: DismissEvent, reason: ModalCloseReason) => onClose?.(event, reason)
  const { getRootProps, getBackdropProps } = useModal({
    isOpen,
    onClose: close,
    container: portalContainer,
    disableScrollLock: !shouldLockScroll,
    disableAriaHidden,
  })
  return (
    <ModalLayer
      isOpen={isOpen}
      shouldKeepMounted={shouldKeepMounted}
      shouldUsePortal={shouldUsePortal}
      container={portalContainer}
      onClose={close}
    >
      <ModalRoot
        {...rest}
        scroll={scroll}
        layer={layer}
        {...getRootProps()}
        {...mergeOverrides({ style, className })}
      >
        <Backdrop {...getBackdropProps()} style={hasBackdrop ? sheet.shown : sheet.clear} />
        <FocusTrap
          isEnabled={isOpen}
          shouldAutoFocus={shouldAutoFocus}
          shouldTrapFocus={shouldTrapFocus}
          shouldEnforceFocus={shouldEnforceFocus}
          shouldRestoreFocus={shouldRestoreFocus}
          style={sheet.content}
        >
          {children}
        </FocusTrap>
      </ModalRoot>
    </ModalLayer>
  )
}

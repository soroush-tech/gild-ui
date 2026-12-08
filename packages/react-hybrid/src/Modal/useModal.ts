'use client'

import type { Ref, RefCallback, SyntheticEvent } from 'react'
import type { ModalCloseReason } from '@gild-ui/shared/props/Modal'
import type { PortalContainer } from '@gild-ui/shared/props/Portal'
import { useModalScope, type DismissEvent } from '../base'

type EventHandlers = Record<string, ((event: SyntheticEvent) => void) | undefined>

export interface UseModalParameters {
  /** Whether the modal is shown. */
  isOpen: boolean
  /** Fired on Escape (the modal on top; a phone's back button and screen reader's escape) or a press of the backdrop. */
  onClose?: (event: DismissEvent, reason: ModalCloseReason) => void
  /** Portal container, or a function returning one. Defaults to the document body; a phone has none. */
  container?: PortalContainer
  /** Disable body scroll-lock while open, on the web. */
  disableScrollLock?: boolean
  /** Skip `aria-hidden` on background siblings (for non-modal popovers), on the web. */
  disableAriaHidden?: boolean
  /** Forwarded ref for the modal root element, on the web. */
  rootRef?: Ref<Element>
}

export interface UseModalReturnValue {
  /** The root's props: `role="presentation"`, your handlers, its ref (the web) and the screen reader's escape (a phone). */
  getRootProps: (otherHandlers?: EventHandlers) => Record<string, unknown>
  /** The backdrop's props: hidden from the screen reader, and its press closes the modal with `'backdropClick'`. */
  getBackdropProps: (otherHandlers?: EventHandlers) => Record<string, unknown>
  /** The root's ref on the web; `null` on a phone. */
  rootRef: RefCallback<Element> | null
  /** Takes the portal's mount node; the root is portaled into the container itself, so nothing is kept. */
  portalRef: (node: HTMLElement | null) => void
  /** Whether it is the modal on top of those open: always on a phone, whose platform stacks its modals. */
  isTopModal: () => boolean
}

/**
 * The parts of a modal: on the web it is kept by the page's manager while open (the scroll lock, the
 * page behind it hidden from the screen reader, the modal on top) and closes on Escape; on a phone the
 * platform's modal keeps itself, and the root takes the screen reader's escape. A press of the backdrop
 * closes it on both.
 */
export function useModal({
  isOpen,
  onClose,
  container,
  disableScrollLock,
  disableAriaHidden,
  rootRef,
}: UseModalParameters): UseModalReturnValue {
  const close = (event: DismissEvent, reason: ModalCloseReason) => onClose?.(event, reason)
  const scope = useModalScope({
    isOpen,
    onClose: close,
    container,
    disableScrollLock,
    disableAriaHidden,
    rootRef,
  })
  return {
    getRootProps: (otherHandlers = {}) => ({
      // The wrapper itself is not interactive: the content carries the dialog's semantics.
      role: 'presentation',
      ...otherHandlers,
      ...scope.rootProps,
    }),
    getBackdropProps: (otherHandlers = {}) => ({
      'aria-hidden': true,
      ...otherHandlers,
      onClick: (event: SyntheticEvent) => {
        otherHandlers.onClick?.(event)
        close(event, 'backdropClick')
      },
    }),
    rootRef: scope.rootRef,
    portalRef: () => {},
    isTopModal: scope.isTopModal,
  }
}

import { useCallback, useEffect, useRef, type Ref } from 'react'
import { ModalManager, type ManagedModal } from '@gild-ui/shared/dom/ModalManager'
import { resolveContainer } from '@gild-ui/shared/dom/resolveContainer'
import { useDismiss } from './dismiss'
import type { UseModalScope } from './modalScope.types'

/** Gives `node` to a ref of any kind. */
const assign = (ref: Ref<Element> | undefined, node: Element | null) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) (ref as { current: Element | null }).current = node
}

// Modals never open on a server, so one manager of the page is safe to share.
const modalManager = new ModalManager()

/**
 * Keeps the modal on the web while it is open: registered with the page's manager (the scroll lock,
 * the other children of the container hidden from the screen reader, the modal on top), and Escape
 * through the stack of overlays, which tells the overlay opened last.
 */
export const useModalScope: UseModalScope = ({
  isOpen,
  onClose,
  container,
  disableScrollLock = false,
  disableAriaHidden = false,
  rootRef,
}) => {
  const root = useRef<Element | null>(null)
  // The modal as the manager tracks it: the root as it was when the modal opened, which the cleanup
  // still has after the ref lets go of it. The root is portaled into the container itself: no mount
  // node of its own is tracked.
  const modal = useRef<ManagedModal | null>(null)
  const ref = useCallback(
    (node: Element | null) => {
      root.current = node
      assign(rootRef, node)
    },
    [rootRef]
  )
  useEffect(() => {
    if (!isOpen) return
    const own = { mount: null, modalRef: root.current } as unknown as ManagedModal
    modal.current = own
    modalManager.add(own, resolveContainer(container) ?? document.body, disableAriaHidden)
    modalManager.mount(own, { disableScrollLock })
    return () => {
      modalManager.remove(own)
    }
  }, [isOpen, container, disableScrollLock, disableAriaHidden])
  useDismiss({ isOpen, onEscape: (event) => onClose(event, 'escapeKey') })
  return {
    rootProps: { ref },
    rootRef: ref,
    isTopModal: () => modalManager.isTopModal(modal.current!),
  }
}

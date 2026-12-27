import { Modal as NativeModal, Platform } from 'react-native'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import type { ModalCloseReason } from '@gild-ui/shared/props/Modal'
import type { ModalProps } from '@gild-ui/react-core/Modal/Modal.types'

// The phone's Modal, over the same props as the web's: the platform's own `Modal`, which sits above
// the screen, takes the system back button, and keeps the focus of the screen reader inside. What it
// does itself (portal, scroll lock, `aria-hidden` on the screen behind, focus trap and restore) the
// props that name it are accepted and not used, and so are `shouldKeepMounted` (a closed platform
// modal renders nothing), `scroll` (the content scrolls itself) and `layer` (it is above everything).

const ModalRoot = styled('div', { name: 'Modal', label: 'Modal' })({
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
})

const ModalBackdrop = styled('button', { label: 'ModalBackdrop' })(({ theme }) => ({
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  backgroundColor: theme.background.backdrop,
}))

// The platform gives the back button no event: the close is the one `onClose` is told of.
const closeEvent = (reason: ModalCloseReason) => new Event(reason)

// On the web target the modal is not the system's: focus stays on the control behind it unless it is
// moved. The root takes the focus when it mounts, and the control gets it back when the modal closes.
// A phone keeps the platform modal's own handling.
const takeFocus = (node: HTMLDivElement) => {
  const previous = document.activeElement
  node.focus()
  return () => {
    if (previous instanceof HTMLElement) previous.focus()
  }
}

/**
 * @description Accessible overlay primitive: the platform's modal, dimmed by a backdrop. It closes on
 * the back button (`'escapeKey'`) and on a press of the backdrop (`'backdropClick'`).
 */
export function Modal({
  isOpen,
  children,
  onClose,
  hasBackdrop = true,
  style,
  className,
  ...rest
}: Readonly<ModalProps>) {
  const isWeb = Platform.OS === 'web'
  // Its only slot is the root, so it takes no `slotProps`: its `data-*` and `aria-*` are the root's. The
  // rest are the web-only props, which it accepts and does not use.
  const [attributes] = splitAttributes(rest)
  return (
    <NativeModal
      visible={isOpen}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => onClose?.(closeEvent('escapeKey'), 'escapeKey')}
    >
      <ModalRoot
        {...attributes}
        ref={isWeb ? takeFocus : undefined}
        tabIndex={isWeb ? -1 : undefined}
        {...mergeOverrides({ style, className })}
      >
        {hasBackdrop ? (
          <ModalBackdrop
            aria-hidden
            onClick={() => onClose?.(closeEvent('backdropClick'), 'backdropClick')}
          />
        ) : null}
        {children}
      </ModalRoot>
    </NativeModal>
  )
}

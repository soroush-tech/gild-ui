import { createElement } from 'react'
import { Modal } from 'react-native'
import { PortalHost } from './Portal'
import type { ModalLayerComponent } from './modalScope.types'

/**
 * The platform's modal, see-through (the root draws the backdrop), over the status bar, with the back
 * button its `'escapeKey'`; a `PortalHost` inside it for what the modal portals. A closed platform modal
 * renders nothing, so `shouldKeepMounted` keeps nothing, and the web's portal props are not read.
 */
export const ModalLayer: ModalLayerComponent = ({ isOpen, onClose, children }) =>
  createElement(
    Modal,
    {
      visible: isOpen,
      transparent: true,
      statusBarTranslucent: true,
      animationType: 'none',
      onRequestClose: () => onClose(new Event('escapeKey'), 'escapeKey'),
    },
    createElement(PortalHost, null, children)
  )

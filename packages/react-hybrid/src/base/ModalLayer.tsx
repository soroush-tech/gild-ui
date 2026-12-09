import { createElement, Fragment } from 'react'
import { BasePortal } from './Portal'
import type { ModalLayerComponent } from './modalScope.types'

/** The web's modal: portaled (or in place), and in the tree while open or kept. */
export const ModalLayer: ModalLayerComponent = ({
  isOpen,
  shouldKeepMounted = false,
  shouldUsePortal = true,
  container,
  children,
}) => {
  if (!shouldKeepMounted && !isOpen) return null
  return shouldUsePortal
    ? createElement(BasePortal, { container }, children)
    : createElement(Fragment, null, children)
}

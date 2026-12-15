import { createElement, Fragment } from 'react'
import type { AnchorLayerComponent } from './anchoredLayout.types'

/** The web places the surface in the window: the layer is nothing of its own. */
export const AnchorLayer: AnchorLayerComponent = ({ children }) =>
  createElement(Fragment, null, children)

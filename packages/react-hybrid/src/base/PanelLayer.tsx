import { createElement, Fragment } from 'react'
import type { PanelLayerComponent } from './popoverPanel.types'

/** The browser draws the popover itself: the layer is nothing of its own. */
export const PanelLayer: PanelLayerComponent = ({ children }) =>
  createElement(Fragment, null, children)

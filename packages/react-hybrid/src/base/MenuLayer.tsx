import { createElement, Fragment } from 'react'
import type { MenuLayerComponent } from './menu.types'

/**
 * The web draws a menu's list in place, inside the menu's own box: the list is fixed in the window, and
 * the focus leaving the box closes it. The layer is nothing of its own.
 */
export const MenuLayer: MenuLayerComponent = ({ children }) =>
  createElement(Fragment, null, children)

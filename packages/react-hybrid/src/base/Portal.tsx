import { createElement, Fragment } from 'react'
import { createPortal } from 'react-dom'
import { ThemeScope } from '../engine/styleEngine'
import type { Base, BasePortalProps, PortalHostProps } from './types'

/** On a phone, the place the portals inside it render into; on the web, where a portal renders into the document, its children. */
export const PortalHost: Base<PortalHostProps> = ({ children }) =>
  createElement(Fragment, null, children)

/**
 * Renders its children out of place, over the page: into the document's body on the web, inside the
 * theme of where it is rendered. In place with `disablePortal`, and on a server, which has no body.
 */
export const BasePortal: Base<BasePortalProps> = ({ children, disablePortal }) => {
  if (disablePortal || typeof document === 'undefined')
    return createElement(Fragment, null, children)
  return createPortal(createElement(ThemeScope, null, children), document.body)
}

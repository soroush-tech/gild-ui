import { createElement, Fragment } from 'react'
import { createPortal } from 'react-dom'
import { resolveContainer } from '@gild-ui/shared/dom/resolveContainer'
import { ThemeScope } from '../engine/styleEngine'
import type { Base, BasePortalProps, PortalHostProps } from './types'

/** On a phone, the place the portals inside it render into; on the web, where a portal renders into the document, its children. */
export const PortalHost: Base<PortalHostProps> = ({ children }) =>
  createElement(Fragment, null, children)

/**
 * Renders its children out of place, over the page: into `container`, or the document's body, inside the
 * theme of where it is rendered, in the same commit as the component that renders it. In place with
 * `disablePortal`. Nothing on a server, which has no body: the content comes when the page hydrates.
 */
export const BasePortal: Base<BasePortalProps> = ({ children, disablePortal, container }) => {
  if (disablePortal) return createElement(Fragment, null, children)
  if (typeof document === 'undefined') return null
  return createPortal(
    createElement(ThemeScope, null, children),
    resolveContainer(container) ?? document.body
  )
}

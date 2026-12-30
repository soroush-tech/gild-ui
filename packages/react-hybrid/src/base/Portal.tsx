import { createElement, Fragment, useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { styled } from '@umber-style/react'
import { resolveContainer } from '@gild-ui/shared/dom/resolveContainer'
import { ThemeScope } from '../engine/styleEngine'
import { createHostRegistry, useNamedHost } from './portalHosts'
import type { Base, BasePortalProps, PortalHostProps } from './types'

// The elements of the named hosts on the page, by name.
const named = createHostRegistry<HTMLElement>()

// The element a named host's portals render into: a box that takes no room of its own, so what is
// rendered into it is laid out by the element around it.
const HostNode = styled('div', { label: 'PortalHost' })({ display: 'contents' })

/** A named host: its children, then the element its portals render into. */
function NamedHost({ name, children }: { name: string; children?: PortalHostProps['children'] }) {
  const [node, setNode] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => {
    if (node === null) return
    named.set(name, node)
    return () => named.remove(name, node)
  }, [name, node])
  return createElement(Fragment, null, children, createElement(HostNode, { ref: setNode }))
}

/**
 * On a phone, the place the portals inside it render into; on the web, where a portal renders into the
 * document, its children. Named, it is the place of the portals that name it, where it stands.
 */
export const PortalHost: Base<PortalHostProps> = ({ name, children }) =>
  name === undefined
    ? createElement(Fragment, null, children)
    : createElement(NamedHost, { name }, children)

/**
 * Renders its children out of place, over the page: into `container`, or the document's body, inside the
 * theme of where it is rendered, in the same commit as the component that renders it; or into the
 * named host `host` names, once it is on the page. In place with `disablePortal`. Nothing on a server, which
 * has no body: the content comes when the page hydrates.
 */
export const BasePortal: Base<BasePortalProps> = ({ children, disablePortal, container, host }) => {
  const target = useNamedHost(named, host)
  if (disablePortal) return createElement(Fragment, null, children)
  if (typeof document === 'undefined') return null
  // A named host is on the page, inside the theme of the component around it.
  if (host !== undefined) return target === undefined ? null : createPortal(children, target)
  return createPortal(
    createElement(ThemeScope, null, children),
    resolveContainer(container) ?? document.body
  )
}

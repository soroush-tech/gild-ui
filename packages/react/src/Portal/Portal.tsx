'use client'

import { ThemeScope } from '@umber-style/react'
import { createPortal } from 'react-dom'
import { resolveContainer } from '@gild-ui/shared/dom/resolveContainer'
import type { PortalProps } from '@gild-ui/react-core/Portal/Portal.types'

/**
 * Renders its children into a DOM node outside the parent hierarchy (the document
 * body by default). Resolves the container synchronously during render, so the
 * portaled content mounts in the same commit - consumers like Modal can rely on
 * their root ref being attached before their effects run. Renders nothing during
 * server rendering.
 */
export function Portal({ children, container }: Readonly<PortalProps>) {
  if (typeof document === 'undefined') {
    return null
  }
  return createPortal(
    <ThemeScope>{children}</ThemeScope>,
    resolveContainer(container) ?? document.body
  )
}

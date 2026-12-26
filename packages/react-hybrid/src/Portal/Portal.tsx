'use client'

import { BasePortal } from '../base'
import type { PortalProps } from '@gild-ui/react-core/Portal/Portal.types'

/**
 * Renders its children out of place, over the page. On the web, into `container` (an element, or a
 * function that returns one) or the document's body, inside the theme of where it is rendered, in the
 * same commit; nothing on a server. On a phone, into the nearest `PortalHost`, which the app renders
 * once at its root (`container` is ignored), and in place with none. Its props are `@gild-ui/react`'s.
 */
export function Portal({ children, container }: Readonly<PortalProps>) {
  return <BasePortal container={container}>{children}</BasePortal>
}

// `PortalHost`: the place the portals inside it render into, on a phone. Render it once at the root of the
// app, inside its `ThemeProvider`, around the screens. On the web it renders its children, so one app
// runs on both.
export { PortalHost } from '../base'

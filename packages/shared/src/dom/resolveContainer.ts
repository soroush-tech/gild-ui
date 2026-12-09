import type { PortalContainer } from '../props/Portal'

/** The element a portal's `container` names, or `null` for the document body. */
export const resolveContainer = (container: PortalContainer | undefined): HTMLElement | null =>
  (typeof container === 'function' ? container() : container) ?? null

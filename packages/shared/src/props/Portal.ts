/** Where a portal renders: an element, a function that returns one, or nothing for the document body. */
export type PortalContainer = HTMLElement | (() => HTMLElement | null) | null

/** Portal's own props. Each platform adds the content. */
export interface PortalOwnProps {
  /** Target node, or a function returning one. Defaults to `document.body`. */
  container?: PortalContainer
}

import type { ReactNode, Ref, RefCallback } from 'react'
import type { ModalCloseReason } from '@gild-ui/shared/props/Modal'
import type { PortalContainer } from '@gild-ui/shared/props/Portal'
import type { DismissEvent } from './dismiss.types'
import type { Base } from './types'

// The declaration of the seam that makes a modal of its content: its web file and its `.native` file are
// both annotated with these types.

/** What a modal closes with: the event, and why. */
export type ModalClose = (event: DismissEvent, reason: ModalCloseReason) => void

/** How a modal is kept, on the web. */
export interface ModalScopeOptions {
  /** Whether the modal is open. */
  isOpen: boolean
  /** Called with `'escapeKey'` on Escape, on the web, when the modal is the overlay opened last; with it on a phone's screen reader's escape. */
  onClose: ModalClose
  /** The element the modal is portaled into, whose scroll it locks and whose other children it hides; the document's body with none. */
  container?: PortalContainer
  /** Leaves the scroll of the container as it is. */
  disableScrollLock?: boolean
  /** Leaves the other children of the container to the screen reader. */
  disableAriaHidden?: boolean
  /** A ref of the modal's root of your own. */
  rootRef?: Ref<Element>
}

/** What the modal's root is given, and whether it is the modal on top. */
export interface ModalScopeBinding {
  /** The root's props: its ref on the web (the modal it is to the page); the screen reader's escape on a phone. */
  rootProps: { ref?: RefCallback<Element>; onAccessibilityEscape?: () => void }
  /** The root's ref on the web, which `rootProps` holds; `null` on a phone. */
  rootRef: RefCallback<Element> | null
  /** Whether it is the modal opened last of those open: always on a phone, whose platform stacks its modals. */
  isTopModal: () => boolean
}

/**
 * Keeps a modal on the web, while it is open: the page's scroll locked (padded by the scrollbar's
 * width), the container's other children hidden from the screen reader, and Escape for the modal on
 * top. A phone's platform modal does all of it itself (`ModalLayer`): the root is given the screen
 * reader's escape.
 */
export type UseModalScope = (options: ModalScopeOptions) => ModalScopeBinding

/** The props of `ModalLayer`. */
export interface ModalLayerProps {
  /** Whether the modal is open. */
  isOpen: boolean
  /** Keeps the content in the tree while closed, on the web. */
  shouldKeepMounted?: boolean
  /** Portals the content, on the web. Default: `true`. */
  shouldUsePortal?: boolean
  /** Where the web portals it. */
  container?: PortalContainer
  /** Called with `'escapeKey'` on a phone's back button. */
  onClose: ModalClose
  /** The modal's root. */
  children?: ReactNode
}

/**
 * Where a modal is drawn. On the web, out of place in a portal (or in place), in the tree while open or
 * kept. On a phone, the platform's own modal, a window of its own over the screens, which keeps the
 * screen reader inside (TalkBack too) and takes the back button; a `PortalHost` inside it draws what is
 * portaled from the modal (a tooltip, a menu) over it. Closed, it renders nothing.
 */
export type ModalLayerComponent = Base<ModalLayerProps>

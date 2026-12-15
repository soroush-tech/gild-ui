import type { ReactNode, Ref } from 'react'
import type {
  DrawerAnchor,
  DrawerCloseReason,
  DrawerToggleAction,
} from '@gild-ui/shared/props/Drawer'
import type { Base } from './types'

// The declaration of the seam of a panel that a button opens by its id (the HTML Popover API on the
// web): its web file and its `.native` file are both annotated with these types.

/** How a panel is shown. */
export interface PopoverPanelOptions {
  /** Shown or hidden by the app; with none, by its toggles alone. */
  isOpen?: boolean
  /** Called when it closes by itself (Escape or the back button, a press outside, its toggle), with why. */
  onClose?: (event: Event, reason: DrawerCloseReason) => void
  /** Locks the scroll of the page while shown, on the web. */
  shouldLockScroll: boolean
}

/** What the panel is given, and whether it is shown. */
export interface PopoverPanelBinding {
  /** Whether it is shown now: the browser's state on the web, the panel's own on a phone. */
  isShown: boolean
  /** The panel element's props: its ref and `popover="auto"` on the web; nothing on a phone. */
  panelProps: { ref?: Ref<HTMLElement>; popover?: 'auto' }
  /** Closes it as a press outside does (`'dismiss'`): a phone's backdrop's; the web's browser does it itself. */
  dismiss: (event: unknown) => void
}

/**
 * A panel shown by a button that names it, closed by Escape and by a press outside. On the web it is
 * an HTML popover (`popover="auto"`): the browser shows it in the top layer and dismisses it, with no
 * script at all, and this follows the browser's state (its `toggle` event), shows and hides it for
 * `isOpen`, tells `onClose` why it closed, and locks the scroll. On a phone, with no such API, the
 * panel keeps its own state, which a toggle finds by the panel's `id`, and the back button closes it.
 */
export type UsePopoverPanel = (id: string, options: PopoverPanelOptions) => PopoverPanelBinding

/** The props of `PanelLayer`. */
export interface PanelLayerProps {
  /** Whether the panel is shown. */
  isShown: boolean
  /** The edge it comes in from. */
  anchor: DrawerAnchor
  /** Dims what is behind it. */
  hasBackdrop: boolean
  /** How long it moves, in milliseconds. */
  duration: number
  /** Called on a press outside it, on a phone. */
  onDismiss: (event: unknown) => void
  /** The panel. */
  children?: ReactNode
}

/**
 * Where the panel is drawn. On the web, in place: the browser draws the popover in its top layer, its
 * backdrop and its move (`::backdrop`, `:popover-open`) styled by the panel. On a phone, over the
 * screens (the `PortalHost`), at its edge, sliding in and out (`Slide`) over a backdrop whose press is
 * a press outside.
 */
export type PanelLayerComponent = Base<PanelLayerProps>

/**
 * The props of a button that shows, hides or toggles the panel of this id, with its own `onClick`:
 * `popovertarget` and `popovertargetaction` on the web, which work with no script; on a phone a press
 * that finds the panel by its id.
 */
export type PanelToggleProps = (
  panel: string,
  action: DrawerToggleAction,
  onClick?: (event: never) => void
) => Record<string, unknown>

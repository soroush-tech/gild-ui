import { createContext, type ReactNode } from 'react'

// A phone has no element to port into: the phone's Sidebar holds the selected item's content and
// name itself, and its items hand them over through this context, which the package does not export.

/** What a phone's `Sidebar` gives its items: a place for the panel's content and name, by item. */
export interface SidebarPanel {
  /** Shows the content of the item of this key in the panel, named after its label. */
  show: (key: string, label: string, content: ReactNode) => void
  /** Clears the panel, if it still shows the content of the item of this key. */
  hide: (key: string) => void
}

/** The panel of the rail around an item, or `null` outside a rail with a panel. */
export const SidebarPanelContext = createContext<SidebarPanel | null>(null)

import type { ComponentConfig } from '../theme/themes'

/** Screen edge a `Sidebar` hugs - item labels render away from that edge. */
export type SidebarAnchor = 'left' | 'right'

/**
 * How a `Sidebar` lays its items out: `inline` (default) is the collapsible icon rail, a label
 * beside its icon while open; `stacked` is a navigation rail - each label under its icon, always
 * shown, in a rail of a fixed width.
 */
export type SidebarLayout = 'inline' | 'stacked'

/**
 * Visual style of a `SidebarItem`: borderless (`text`, default), `outlined`, or
 * `plain` - no fill and no hover or press feedback, so selection reads through
 * the text color alone.
 */
export type SidebarItemVariant = 'outlined' | 'text' | 'plain'

/**
 * Sidebar's own props. Each platform adds the props of the `Flex` it is, the content, the panel's
 * content (`panel`) and its props (`panelProps`), `style` and `slotProps`.
 */
export interface SidebarOwnProps {
  /**
   * Whether item labels are shown. Controlled - the toggle lives with the
   * consumer (typically a menu button in the app bar). A `stacked` rail always shows
   * them. Default: `false`.
   */
  isOpen?: boolean
  /**
   * How the items are laid out: `'inline'` is the collapsible icon rail, a label beside its
   * icon while open; `'stacked'` is a navigation rail - each label under its icon, always
   * shown, in a rail of `stackedWidth`. Default: `'inline'`.
   */
  layout?: SidebarLayout
  /** Rail width of a `stacked` layout. Default: `'5.5rem'`. */
  stackedWidth?: string
  /** Screen edge the rail hugs - labels render away from it. Default: `'left'`. */
  anchor?: SidebarAnchor
  /** Default variant for every item - an item's own `variant` wins. Default: `'text'`. */
  variant?: SidebarItemVariant
  /** Rail width while open. Default: `'14rem'`. */
  expandedWidth?: string
  /** Rail width while collapsed (icons only). Default: `'3.5rem'`. */
  collapsedWidth?: string
  /**
   * Render a second column beside the rail holding the selected item's
   * `children`. Off by default, where children render inline in the item row
   * instead. Default: `false`.
   */
  hasPanel?: boolean
  /** Width of the panel column. Only meaningful with `hasPanel` or `panel`. Default: `'18rem'`. */
  panelWidth?: string
  /** Accessible name of the navigation landmark - required so multiple navs stay distinguishable. */
  'aria-label': string
}

/**
 * State provided by `Sidebar` and consumed by `SidebarItem`: whether labels
 * are shown, which side the rail hugs (decides the label side), the rail-wide
 * default item variant (an item's own `variant` wins), how the items are laid
 * out, and whether the rail renders a panel column - which decides where an
 * item's `children` go.
 */
export interface SidebarContextValue {
  isOpen: boolean
  anchor: SidebarAnchor
  variant: SidebarItemVariant
  /** How the items are laid out - an inline row, or an icon with its label under it. */
  layout: SidebarLayout
  /** Whether the rail renders a panel column; items port their children into it. */
  hasPanel: boolean
  /** `id` of the panel element, so the selected item can point `aria-controls` at it. */
  panelId?: string
  /**
   * The panel's DOM node - the container the selected item ports its `children`
   * into. `null` until the panel has mounted, and whenever `hasPanel` is off.
   */
  panelNode?: HTMLElement | null
  /**
   * Publishes the porting item's `label` so the panel can be named after it.
   * Only the name travels through context; the content itself is ported.
   */
  setPanelLabel?: (label: string | null) => void
}

/** The resolved props Sidebar's styled elements receive - what `ownerState` exposes. */
export type SidebarOwnerState = Record<string, unknown>

/** The slots of Sidebar a theme can style with `styleOverrides`. */
export type SidebarSlot = 'root' | 'rail' | 'panel'

/** What `theme.components.Sidebar` takes. */
export type SidebarThemeConfig = ComponentConfig<SidebarOwnerState, SidebarSlot>

import type { ComponentConfig } from '../theme/themes'
import type { NavTreeColor } from './NavTree'

/** NavLink's own props. Each platform adds the attributes of its anchor, the name, the note and `slotProps`. */
export interface NavLinkOwnProps {
  /** Where it goes. */
  href: string
  /** Whether it is the page the reader is on - marked with `aria-current="page"` and filled. Default: `false`. */
  isCurrent?: boolean
  /** Whether the page is outside the site: it opens in a tab of its own, with an arrow after it. Default: `false`. */
  isExternal?: boolean
  /** Palette color of the pill - resolves to `theme.palette`. Default: its `NavTree`'s. */
  color?: NavTreeColor
}

/** The resolved props NavLink's styled elements receive - what `ownerState` exposes. */
export type NavLinkOwnerState = Record<string, unknown>

/** The slots of NavLink a theme can style with `styleOverrides`. */
export type NavLinkSlot = 'root' | 'label' | 'note'

/** What `theme.components.NavLink` takes. */
export type NavLinkThemeConfig = ComponentConfig<NavLinkOwnerState, NavLinkSlot>

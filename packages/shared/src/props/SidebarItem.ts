import type { IconName } from '../icons/icons'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { SidebarItemVariant } from './Sidebar'

/** Density token - controls padding and font size. Resolves against `theme.sizes`. */
export type SidebarItemSize = keyof Theme['sizes']

/**
 * SidebarItem's own props, beside the Pressable props it takes. Each platform adds the content
 * (`children`), `style` and `slotProps`.
 */
export interface SidebarItemOwnProps {
  /** Icon shown in both the collapsed and open states - pinned to the anchored edge. */
  icon: IconName
  /** Accessible name; also the default visible content while open. */
  label: string
  /** Visual style - overrides the enclosing `Sidebar`'s `variant` (default `'text'`). */
  variant?: SidebarItemVariant
  /** Padding and font size - resolves against `theme.sizes`. Default: `'sm'`. */
  size?: SidebarItemSize
  /**
   * Active state - drives `aria-pressed` and the selected fill. A link (an item given `href`)
   * is marked the current page with `aria-current` by the caller instead: pass
   * `aria-current="page"` and `aria-pressed={undefined}`, which win over the item's own.
   */
  isSelected?: boolean
  /** Fired when the item is activated. */
  onSelect?: () => void
}

/** The resolved props SidebarItem's styled elements receive - what `ownerState` exposes. */
export type SidebarItemOwnerState = Record<string, unknown>

/** The slots of SidebarItem a theme can style with `styleOverrides`. */
export type SidebarItemSlot = 'root' | 'pill'

/** What `theme.components.SidebarItem` takes. */
export type SidebarItemThemeConfig = ComponentConfig<SidebarItemOwnerState, SidebarItemSlot>

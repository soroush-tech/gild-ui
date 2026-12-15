import type { ComputedRef, InjectionKey } from 'vue'
import type { SidebarContextValue } from '@gild-ui/shared/props/Sidebar'

export type {
  SidebarAnchor,
  SidebarContextValue,
  SidebarItemVariant,
  SidebarLayout,
} from '@gild-ui/shared/props/Sidebar'

/**
 * The state `Sidebar` provides and `SidebarItem` injects - the open state, the anchor, the rail-wide
 * variant, the layout and the panel: the Vue form of the web's context, a computed value under this
 * key.
 */
export const SidebarContext: InjectionKey<ComputedRef<SidebarContextValue>> = Symbol('Sidebar')

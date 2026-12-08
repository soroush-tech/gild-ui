import type { ComponentConfig } from '../theme/themes'

/** NavGroup's own props. Each platform adds the attributes of its element, the label, the links and `slotProps`. */
export interface NavGroupOwnProps {
  /** Whether the group folds under its label, as a native `details`. Default: `false`. */
  isCollapsible?: boolean
  /**
   * Whether a collapsible group is open. The reader can still fold it or open it; a change of this
   * prop opens or closes it - open the group that holds the current page. Default: `false`.
   */
  isOpen?: boolean
}

/** The resolved props NavGroup's styled elements receive - what `ownerState` exposes. */
export type NavGroupOwnerState = Record<string, unknown>

/** The slots of NavGroup a theme can style with `styleOverrides`. */
export type NavGroupSlot = 'root' | 'label' | 'list'

/** What `theme.components.NavGroup` takes. */
export type NavGroupThemeConfig = ComponentConfig<NavGroupOwnerState, NavGroupSlot>

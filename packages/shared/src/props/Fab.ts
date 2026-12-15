import type { ThemeColor, ThemeSize } from '@gild-ui/core/theme'
import type { ComponentConfig } from '../theme/themes'

export type FabVariant = 'circular' | 'extended'

/** Fab's own props, beside the Button props it takes. Each platform adds its icon, `ref` and `slotProps`. */
export interface FabOwnProps {
  /** A circle, or a pill with a label. Default: `'circular'`. */
  variant?: FabVariant
  /**
   * Draws an extended fab as its icon alone - a circle - and back again, the label moving in and out
   * over `theme.transitions`. The label stays in the tree, so the fab keeps its name. A circular
   * fab ignores it. Default: `false`.
   */
  isCollapsed?: boolean
}

/** The defaults a theme may set for every `Fab`. */
export interface FabOwnerState {
  variant?: FabVariant
  color?: ThemeColor
  size?: ThemeSize
}

/** The slots of Fab a theme can style with `styleOverrides`. */
export type FabSlot = 'root' | 'label' | 'labelText'

/** What `theme.components.Fab` takes. */
export type FabThemeConfig = ComponentConfig<FabOwnerState, FabSlot>

import type { ComponentConfig } from '../theme/themes'

/** The value a `ToggleButton` stands for in its `ToggleButtonGroup`. */
export type ToggleButtonValue = string | number

/**
 * ToggleButton's own props, beside the Button props it takes. Each platform adds the attributes of
 * its element, `style`, the content and its `onChange` (Vue: the `change` emit).
 */
export interface ToggleButtonOwnProps {
  /** The value associated with the button inside a `ToggleButtonGroup`. */
  value: ToggleButtonValue
  /** Active state - inferred from the group's value when omitted. Drives `aria-pressed`. */
  isSelected?: boolean
}

/** The resolved props ToggleButton's styled elements receive - what `ownerState` exposes. */
export type ToggleButtonOwnerState = Record<string, unknown>

/** The slots of ToggleButton a theme can style with `styleOverrides`. */
export type ToggleButtonSlot = 'root'

/** What `theme.components.ToggleButton` takes. */
export type ToggleButtonThemeConfig = ComponentConfig<ToggleButtonOwnerState, ToggleButtonSlot>

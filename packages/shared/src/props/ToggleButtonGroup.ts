import type { ComponentConfig } from '../theme/themes'
import type { ButtonColor } from './Button'
import type { ToggleButtonValue } from './ToggleButton'

/**
 * ToggleButtonGroup's own props, beside the ButtonGroup props it takes. Each platform adds the
 * attributes of its element, `style`, the content and its `onChange` (Vue: `v-model` and the
 * `change` emit).
 */
export interface ToggleButtonGroupOwnProps {
  /** Selected value(s) - single when `isExclusive`, array otherwise. Controlled. */
  value?: ToggleButtonValue | ToggleButtonValue[] | null
  /** Only one child value can be selected at a time. Default: `false`. */
  isExclusive?: boolean
}

/**
 * Selection state provided by `ToggleButtonGroup` and consumed by `ToggleButton`.
 * Visual config (color / size / disabled / fullWidth) travels via `ButtonGroupContext`.
 */
export interface ToggleButtonGroupContextValue {
  /** Selected value(s) - single when exclusive, array otherwise. */
  value?: ToggleButtonValue | ToggleButtonValue[] | null
  /** Fired with the clicked button's value - the group resolves the next selection. */
  onToggle?: (value: ToggleButtonValue) => void
}

/** The defaults a theme may set for every `ToggleButtonGroup`: its `color`, `'default'` by default. */
export interface ToggleButtonGroupOwnerState {
  color?: ButtonColor
}

/** The slots of ToggleButtonGroup a theme can style with `styleOverrides`. */
export type ToggleButtonGroupSlot = 'root'

/** What `theme.components.ToggleButtonGroup` takes. */
export type ToggleButtonGroupThemeConfig = ComponentConfig<
  ToggleButtonGroupOwnerState,
  ToggleButtonGroupSlot
>

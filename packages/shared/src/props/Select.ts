import type { SpaceProps, LayoutProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { IconName } from '../icons/icons'

/** The union of value shapes `Select` holds: a single value, or an array in multiple mode. */
export type SelectValue = string | number | Array<string | number>
export type SelectColor = keyof Theme['palette']
export type SelectTextColor = keyof Theme['text']
export type SelectBackgroundToken = keyof Theme['background']
export type SelectVariant = 'default' | 'outlined' | 'text' | 'underline'
export type SelectSize = keyof Theme['sizes']

/**
 * Select's own props. Each platform adds its options (`MenuItem` children, or the default slot), the
 * change and open listeners, `renderValue`, the props of its icon, `className`, `style` and
 * `slotProps`.
 */
export interface SelectOwnProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  /** Render a native `<select>` (delegates to `NativeSelect`, single-select) instead of the custom listbox. */
  native?: boolean
  /** Allow selecting several options - `value` becomes an array. Ignored on the native path. */
  multiple?: boolean
  /** Size the trigger to the current selection instead of reserving the widest option's width. When `false` (default) the trigger keeps a stable width, avoiding layout shift on selection. */
  autoWidth?: boolean
  /** Controlled value - a single option value, or an array when `multiple`. */
  value?: SelectValue
  /** Uncontrolled initial value. */
  defaultValue?: SelectValue
  /** Controlled open state of the listbox. */
  open?: boolean
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean
  /** Empty-state label shown in the trigger while nothing is selected. */
  placeholder?: string
  /** Corner radius - applies only to `default` and `outlined` variants. */
  borderRadius?: keyof Theme['radii']
  /** Focus/active border color - resolves to `theme.palette[color].main`. Default: 'primary', overridable via `theme.defaults.color`. */
  color?: SelectColor
  /** Text color of the trigger value - resolves against `theme.text`. Default: 'primary', overridable via `theme.defaults.accentTextColor`. */
  textColor?: SelectTextColor
  /** Background color - resolves against `theme.background`. Default: `theme.control.paper` (or the theme's `defaults.inputBg`). */
  bg?: SelectBackgroundToken
  disabled?: boolean
  error?: boolean
  fullWidth?: boolean
  required?: boolean
  /** Controls padding and font size. Default: 'md', overridable via `theme.defaults.size`. */
  size?: SelectSize
  /** Visual style - mirrors `TextInput`/`NativeSelect`. Default: `'default'`. */
  variant?: SelectVariant
  /** Dropdown affordance icon. Default: `'expand_more'` / `'expand_less'` when open. */
  iconName?: IconName
  id?: string
  name?: string
  /** Labels the trigger for assistive tech (id of a visible label element). */
  labelId?: string
  'aria-label'?: string
  'data-testid'?: string
}

/** The resolved props Select's styled elements receive - what `ownerState` exposes. */
export type SelectOwnerState = Record<string, unknown>

/** The slots of Select a theme can style with `styleOverrides`. */
export type SelectSlot = 'root' | 'value' | 'valueArea' | 'valueGhost' | 'listbox'

/** What `theme.components.Select` takes. */
export type SelectThemeConfig = ComponentConfig<SelectOwnerState, SelectSlot>

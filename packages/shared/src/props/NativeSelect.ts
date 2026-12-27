import type { SpaceProps, LayoutProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { IconName } from '../icons/icons'

export type NativeSelectColor = keyof Theme['palette']
export type NativeSelectTextColor = keyof Theme['text']
export type NativeSelectBackgroundToken = keyof Theme['background']
export type NativeSelectVariant = 'default' | 'outlined' | 'text' | 'underline'
export type NativeSelectSize = keyof Theme['sizes']

export interface NativeSelectOption {
  label: string
  value: string | number
}

/**
 * NativeSelect's own props. Each platform adds its change listener, the props of its icon, the
 * attributes of the native `<select>`, `className`, `style` and `slotProps`.
 */
export interface NativeSelectOwnProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  /** The options to populate the select with. */
  options: NativeSelectOption[]
  /** Controlled value - matches an option's `value`. */
  value?: string | number
  /** Uncontrolled initial value. */
  defaultValue?: string | number
  /** Empty-state label rendered as a disabled first option, shown while nothing is selected. */
  placeholder?: string
  /** Corner radius - applies only to `default` and `outlined` variants. Resolves against `theme.radii`. */
  borderRadius?: keyof Theme['radii']
  /** Focus/active border color - resolves to `theme.palette[color].main`. Default: 'primary', overridable via `theme.defaults.color`. */
  color?: NativeSelectColor
  /** Text color of the selected value - resolves against `theme.text`. Default: the accent `color`'s `main`. */
  textColor?: NativeSelectTextColor
  /** Background color - resolves against `theme.background`. Default: `theme.control.paper` (or the theme's `defaults.inputBg`). */
  bg?: NativeSelectBackgroundToken
  /** Disables the select. */
  disabled?: boolean
  /** Marks the field as invalid - applies error border color. */
  error?: boolean
  /** Stretches the root to fill its container. */
  fullWidth?: boolean
  /** Dropdown affordance icon. Default: `'expand_more'`. */
  iconName?: IconName
  id?: string
  name?: string
  required?: boolean
  /** Controls padding and font size. Default: 'md', overridable via `theme.defaults.size`. */
  size?: NativeSelectSize
  /**
   * Visual style of the select.
   * - `outlined` / `default` - full border box (default)
   * - `underline` - border on bottom only
   * - `text` - no border, transparent background
   */
  variant?: NativeSelectVariant
  /** On the `<select>`, as every `aria-*` attribute: the element the user works. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  /** On the `<select>`, as every `data-*` attribute. `slotProps.root` puts one on the frame. */
  'data-testid'?: string
}

/** The resolved props NativeSelect's styled elements receive - what `ownerState` exposes. */
export type NativeSelectOwnerState = Record<string, unknown>

/** The slots of NativeSelect a theme can style with `styleOverrides`. */
export type NativeSelectSlot = 'root' | 'select' | 'icon'

/** What `theme.components.NativeSelect` takes. */
export type NativeSelectThemeConfig = ComponentConfig<NativeSelectOwnerState, NativeSelectSlot>

import type { SpaceProps } from '@soroush.tech/styled-system'
import type { PaletteColor } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

export type CheckboxColor = PaletteColor
export type CheckboxSize = keyof Theme['sizes']

/**
 * Checkbox's own props: its state, its look and its field. Each platform adds the icons, the label,
 * the change listener, `className`, `style`, `slotProps` and the attributes of its input.
 */
export interface CheckboxOwnProps extends SpaceProps {
  /** Controlled checked state. */
  checked?: boolean
  /** Initial checked state for uncontrolled usage. */
  defaultChecked?: boolean
  /** Disables the checkbox. */
  disabled?: boolean
  /** Stroke/fill color. `'default'` resolves to `theme.text.secondary`. Default: `'default'`. */
  color?: CheckboxColor
  /** Text color of the label, resolves against `theme.text`. Default: the control's `FormControl` or `Form` `textColor`, else the control's color. */
  textColor?: keyof Theme['text']
  /** Icon size. Default: `'medium'`. */
  size?: CheckboxSize
  /** Stretches the root to `width: 100%`. Default: `false`. */
  fullWidth?: boolean
  /** Displays the indeterminate state (dash icon). Takes priority over `checked`. */
  indeterminate?: boolean
  /** Forwarded to the underlying `<input>` for label association. */
  id?: string
  /** Marks the field as required in a form. */
  required?: boolean
  name?: string
  value?: string | number | readonly string[]
}

/** The resolved props Checkbox's styled elements receive - what `ownerState` exposes. */
export type CheckboxOwnerState = Record<string, unknown>

/** The slots of Checkbox a theme can style with `styleOverrides`. */
export type CheckboxSlot = 'root' | 'input' | 'icon' | 'label'

/** What `theme.components.Checkbox` takes. */
export type CheckboxThemeConfig = ComponentConfig<CheckboxOwnerState, CheckboxSlot>

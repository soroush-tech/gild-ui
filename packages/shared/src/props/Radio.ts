import type { SpaceProps } from '@soroush.tech/styled-system'
import type { PaletteColor } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

export type RadioColor = PaletteColor
export type RadioSize = keyof Theme['sizes']

/** The value a radio submits, and stands for in its group. */
export type RadioValue = string | number | readonly string[]

/**
 * Radio's own props: its state, its look and its field. Each platform adds the icons, the label, the
 * change listener, `className`, `style`, `slotProps` and the attributes of its input.
 */
export interface RadioOwnProps extends SpaceProps {
  /** Controlled checked state. Must be paired with `onChange`. */
  checked?: boolean
  /** Disables the radio. */
  disabled?: boolean
  /** Stroke/fill color. `'default'` resolves to `theme.text.secondary`. Default: `'default'`. */
  color?: RadioColor
  /** Text color of the label, resolves against `theme.text`. Default: the control's `FormControl` or `Form` `textColor`, else the control's color. */
  textColor?: keyof Theme['text']
  /** Icon size. Default: `'medium'`. */
  size?: RadioSize
  /** Forwarded to the underlying `<input>` for label association. */
  id?: string
  /** Marks the field as required in a form. */
  required?: boolean
  /** Radio group name - required for native group exclusivity. */
  name?: string
  /** Value submitted with the form when this radio is selected. */
  value?: RadioValue
}

/** The resolved props Radio's styled elements receive - what `ownerState` exposes. */
export type RadioOwnerState = Record<string, unknown>

/** The slots of Radio a theme can style with `styleOverrides`. */
export type RadioSlot = 'root' | 'input' | 'icon' | 'label'

/** What `theme.components.Radio` takes. */
export type RadioThemeConfig = ComponentConfig<RadioOwnerState, RadioSlot>

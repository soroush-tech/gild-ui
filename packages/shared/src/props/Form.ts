import type { ComponentConfig, Theme } from '../theme/themes'

/** Form's own props: the defaults it gives every field. Each platform adds the content, the submit listener, `style` and its attributes. */
export interface FormOwnProps {
  /** Default control size for every field - overridable per FormControl/control. */
  size?: keyof Theme['sizes']
  /** Default accent color for every field. */
  color?: keyof Theme['palette']
  /** Default text color for every field's label/helper/input - resolves against `theme.text`. */
  textColor?: keyof Theme['text']
  /** Disables every field. */
  disabled?: boolean
  /** Stretches every field to fill its container. */
  fullWidth?: boolean
}

/** Form-wide defaults, lowest priority in the override chain (overridden by FormControl, then explicit props). */
export interface FormContextValue {
  size?: keyof Theme['sizes']
  color?: keyof Theme['palette']
  /** Text color for label/helper/input content - resolves against `theme.text`. */
  textColor?: keyof Theme['text']
  disabled?: boolean
  fullWidth?: boolean
}

/** The resolved props Form's styled elements receive - what `ownerState` exposes. */
export type FormOwnerState = Record<string, unknown>

/** The slots of Form a theme can style with `styleOverrides`. */
export type FormSlot = 'root'

/** What `theme.components.Form` takes. */
export type FormThemeConfig = ComponentConfig<FormOwnerState, FormSlot>

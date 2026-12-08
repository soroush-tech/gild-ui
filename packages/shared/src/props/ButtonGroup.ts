import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { ButtonColor, ButtonSize, ButtonVariant } from './Button'

export type ButtonGroupOrientation = 'horizontal' | 'vertical'

export type ButtonGroupRadius = keyof Theme['radii']

/** ButtonGroup's own props. Each platform adds the attributes of its element, `as`, `style` and the content. */
export interface ButtonGroupOwnProps extends SpaceProps {
  /** Visual style for all child buttons. Default: `'outlined'`. */
  variant?: ButtonVariant
  /** Color palette for all child buttons - resolves against `theme.palette`. Default: 'primary', overridable via `theme.defaults.color`. */
  color?: ButtonColor
  /** Density for all child buttons - resolves against `theme.sizes`. Default: 'md', overridable via `theme.defaults.size`. */
  size?: ButtonSize
  /** Layout flow direction. Default: `'horizontal'`. */
  orientation?: ButtonGroupOrientation
  /** Group corner radius - rounds the group's outer corners only. Resolves against `theme.radii`. Default: 'md', overridable via `theme.defaults.borderRadius`. */
  borderRadius?: ButtonGroupRadius
  /** Disables all child buttons. Default: `false`. */
  disabled?: boolean
  /** Group fills its container; children share the width. Default: `false`. */
  fullWidth?: boolean
}

/** Group-wide defaults provided by `ButtonGroup` and consumed by `Button` (explicit props win). */
export interface ButtonGroupContextValue {
  variant?: ButtonVariant
  color?: ButtonColor
  size?: ButtonSize
  disabled?: boolean
  fullWidth?: boolean
}

/** The resolved props ButtonGroup's styled elements receive - what `ownerState` exposes. */
export type ButtonGroupOwnerState = Record<string, unknown>

/** The slots of ButtonGroup a theme can style with `styleOverrides`. */
export type ButtonGroupSlot = 'root'

/** What `theme.components.ButtonGroup` takes. */
export type ButtonGroupThemeConfig = ComponentConfig<ButtonGroupOwnerState, ButtonGroupSlot>

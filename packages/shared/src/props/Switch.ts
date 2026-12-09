import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'

export type SwitchColor = keyof Theme['palette']
export type SwitchSize = keyof Theme['sizes']
export type SwitchEdge = 'start' | 'end' | false
export type SwitchVariant = 'outside' | 'inside'

/**
 * Switch's own props: its state, its look and its field. Each platform adds the icons, the label, the
 * change listener, `className`, `style`, `slotProps` and the attributes of its input.
 */
export interface SwitchOwnProps extends SpaceProps {
  checked?: boolean
  defaultChecked?: boolean
  disabled?: boolean
  /** Accepted for API parity - the design system does not implement ripple. */
  disableRipple?: boolean
  color?: SwitchColor
  /** Text color of the label, resolves against `theme.text`. Default: the control's `FormControl` or `Form` `textColor`, else the control's color. */
  textColor?: keyof Theme['text']
  size?: SwitchSize
  variant?: SwitchVariant
  bg?: keyof Theme['background']
  /**
   * Shows ✓/✕ indicators.
   * - `"outside"` - marks appear as SVG icons inside the thumb.
   * - `"inside"` - marks appear as CSS pseudo-elements in the track.
   * Custom `icon`/`checkedIcon` override the defaults when `marked` is true.
   */
  marked?: boolean
  edge?: SwitchEdge
  id?: string
  required?: boolean
}

/** The resolved props Switch's styled elements receive - what `ownerState` exposes. */
export type SwitchOwnerState = Record<string, unknown>

/** The slots of Switch a theme can style with `styleOverrides`. */
export type SwitchSlot = 'root' | 'input' | 'track' | 'thumb' | 'label'

/** What `theme.components.Switch` takes. */
export type SwitchThemeConfig = ComponentConfig<SwitchOwnerState, SwitchSlot>

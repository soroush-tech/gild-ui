import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'

export type SwitchColor = keyof Theme['palette']
export type SwitchSize = keyof Theme['sizes']
export type SwitchEdge = 'start' | 'end' | false
export type SwitchVariant = 'outside' | 'inside'
export type SwitchShape = 'pill' | 'rounded'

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
  /**
   * The palette color of a switch that is on: its track in its `dark`, its thumb in its `light`. Off, the
   * switch is `theme.control.track` and `theme.control.thumb`. Default: `'default'`.
   */
  color?: SwitchColor
  /**
   * Keeps the thumb in `theme.control.thumb` when the switch is on, so only the track changes colour.
   * Default: `false`.
   */
  hasFixedThumb?: boolean
  /**
   * Keeps the track in `theme.control.track` when the switch is on, so only the thumb changes colour:
   * it takes the color's `main`. With `hasFixedThumb` too, only the thumb's place shows the state.
   * Default: `false`.
   */
  hasFixedTrack?: boolean
  /** Text color of the label, resolves against `theme.text`. Default: the control's `FormControl` or `Form` `textColor`, else the text around it. */
  textColor?: keyof Theme['text']
  size?: SwitchSize
  variant?: SwitchVariant
  /**
   * The corners: `'pill'`, a pill track and a circle thumb, or `'rounded'`, the theme's radius
   * (`defaults.borderRadius`, else `md`) on both, kept under half of each side. Default: `'pill'`.
   */
  shape?: SwitchShape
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

/** The defaults a theme may set for every `Switch`. */
export interface SwitchOwnerState {
  color?: SwitchColor
  shape?: SwitchShape
  hasFixedThumb?: boolean
  hasFixedTrack?: boolean
}

/** The slots of Switch a theme can style with `styleOverrides`. */
export type SwitchSlot = 'root' | 'input' | 'track' | 'thumb' | 'label'

/** What `theme.components.Switch` takes. */
export type SwitchThemeConfig = ComponentConfig<SwitchOwnerState, SwitchSlot>

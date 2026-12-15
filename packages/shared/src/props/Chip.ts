import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ThemeColor, ThemeRadii, ThemeSize } from '@gild-ui/core/theme'
import type { Shape } from '@gild-ui/core/utils'
import type { ComponentConfig, Theme } from '../theme/themes'

export type ChipVariant = 'contained' | 'outlined' | 'text'
export type ChipColor = keyof Theme['palette']
export type ChipSize = keyof Theme['sizes']

export type ChipShape = Shape

/**
 * Chip's own props: its look, its delete control's name and its state. Each platform adds the label,
 * the icon and the avatar, the click and delete listeners, `className`, `style`, `slotProps` and the
 * attributes of its body.
 */
export interface ChipOwnProps extends SpaceProps {
  /** Filled, outlined, or only its text - as `Button`'s. Default: `'contained'`. */
  variant?: ChipVariant
  /** Resolves to `theme.palette`. Default: `'default'`. */
  color?: ChipColor
  /** Resolves against `theme.sizes`. Default: `'md'`. */
  size?: ChipSize
  /**
   * Corner shape: `'square'` is 0, `'pill'` a full round, `'rounded'` the radius of `borderRadius`.
   * Default: `'pill'`.
   */
  shape?: ChipShape
  /** The radius of a `'rounded'` chip, resolves against `theme.radii`. Default: `theme.defaults.borderRadius`, else `'md'`. Other shapes ignore it. */
  borderRadius?: keyof Theme['radii']
  /** Names the delete control - no built-in English. */
  deleteLabel?: string
  /** Stays as it is, off. Default: `false`. */
  disabled?: boolean
}

/** The corner shapes of a control or a surface. */
type ShapeKey = 'square' | 'rounded' | 'pill'

/** The defaults a theme may set for every `Chip` - its `deleteLabel` gives it a language. */
export interface ChipOwnerState {
  variant?: 'contained' | 'outlined' | 'text'
  color?: ThemeColor
  size?: ThemeSize
  shape?: ShapeKey
  borderRadius?: keyof ThemeRadii
  deleteLabel?: string
}

/** The slots of Chip a theme can style with `styleOverrides`. */
export type ChipSlot = 'root' | 'body' | 'label' | 'icon' | 'avatar' | 'deleteIcon'

/** What `theme.components.Chip` takes. */
export type ChipThemeConfig = ComponentConfig<ChipOwnerState, ChipSlot>

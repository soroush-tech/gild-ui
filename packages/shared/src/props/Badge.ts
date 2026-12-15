import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ThemeColor } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

export type BadgeVariant = 'standard' | 'dot'
export type BadgeOverlap = 'rectangular' | 'circular'
export type BadgeColor = keyof Theme['palette']

export interface BadgeAnchorOrigin {
  vertical: 'top' | 'bottom'
  /** `'end'` is the right side, and the left in a right-to-left page. */
  horizontal: 'start' | 'end'
}

/**
 * Badge's own props: its count and its look. Each platform adds what it sits over, the content of the
 * badge, `className`, `style`, `slotProps` and `data-testid`.
 */
export interface BadgeOwnProps extends SpaceProps {
  /** Above it, a number shows as `99+` - the number given. Default: `99`. */
  max?: number
  /** A count, or only a dot. Default: `'standard'`. */
  variant?: BadgeVariant
  /** Resolves to `theme.palette`. Default: `'error'`. */
  color?: BadgeColor
  /** Draws no badge. Default: `false`. */
  isHidden?: boolean
  /** Draws a badge for a count of zero. Default: `false`. */
  shouldShowZero?: boolean
  /** The corner it sits on - mirrored right to left. Default: `{ vertical: 'top', horizontal: 'end' }`. */
  anchorOrigin?: BadgeAnchorOrigin
  /** Sits on the corner of the box, or on the curve of a circle. Default: `'rectangular'`. */
  overlap?: BadgeOverlap
  /** What a screen reader hears of the badge, with its child - no built-in English. */
  badgeLabel?: string
}

/** The defaults a theme may set for every `Badge`. */
export interface BadgeOwnerState {
  max?: number
  variant?: 'standard' | 'dot'
  color?: ThemeColor
  anchorOrigin?: { vertical: 'top' | 'bottom'; horizontal: 'start' | 'end' }
  overlap?: 'rectangular' | 'circular'
}

/** The slots of Badge a theme can style with `styleOverrides`. */
export type BadgeSlot = 'root' | 'badge' | 'label'

/** What `theme.components.Badge` takes. */
export type BadgeThemeConfig = ComponentConfig<BadgeOwnerState, BadgeSlot>

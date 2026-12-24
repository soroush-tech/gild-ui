import type { ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { BadgeOwnProps, BadgeSlot } from '@gild-ui/shared/props/Badge'

export type {
  BadgeVariant,
  BadgeOverlap,
  BadgeColor,
  BadgeAnchorOrigin,
  BadgeOwnerState,
  BadgeSlot,
  BadgeThemeConfig,
} from '@gild-ui/shared/props/Badge'

export interface BadgeProps extends BadgeOwnProps {
  /** What the badge sits over. */
  children?: ReactNode
  /** The count or the text. */
  badgeContent?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<BadgeSlot>
  'data-testid'?: string
}

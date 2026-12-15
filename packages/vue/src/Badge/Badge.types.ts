import type { BadgeOwnProps, BadgeSlot } from '@gild-ui/shared/props/Badge'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  BadgeAnchorOrigin,
  BadgeColor,
  BadgeOverlap,
  BadgeOwnerState,
  BadgeSlot,
  BadgeThemeConfig,
  BadgeVariant,
} from '@gild-ui/shared/props/Badge'

/**
 * The props of `Badge`: its own props, and its count. What it sits over is the default slot. The count
 * is a prop, not a slot, as Badge reads it: a number past `max` shows as `max+`, and zero shows nothing.
 */
export type BadgeProps = BadgeOwnProps & {
  /** The count or the text. */
  badgeContent?: string | number
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<BadgeSlot>
  'data-testid'?: string
}

/** The slots of the `Badge` component: what the badge sits over. */
export interface BadgeSlots {
  default?: Slot
}

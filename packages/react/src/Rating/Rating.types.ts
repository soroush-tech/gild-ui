import type { MouseEvent, ReactNode, SyntheticEvent } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { RatingOwnProps, RatingSlot } from '@gild-ui/shared/props/Rating'

export type { RatingOwnerState, RatingSlot, RatingThemeConfig } from '@gild-ui/shared/props/Rating'

export interface RatingProps extends RatingOwnProps {
  /** Fired when the rating changes - `null` when it is cleared. */
  onChange?: (event: SyntheticEvent<HTMLInputElement>, value: number | null) => void
  /** Fired as the hovered value changes - `-1` when the pointer leaves. */
  onChangeActive?: (event: MouseEvent<HTMLElement>, value: number) => void
  /** The filled item. Default: the `star` icon. */
  icon?: ReactNode
  /** The empty item. Default: the `star_border` icon. */
  emptyIcon?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<RatingSlot>
}

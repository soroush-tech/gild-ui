import type { HTMLAttributes } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { SkeletonOwnProps, SkeletonSlot } from '@gild-ui/shared/props/Skeleton'

export type {
  SkeletonAnimation,
  SkeletonOwnerState,
  SkeletonRadius,
  SkeletonSlot,
  SkeletonThemeConfig,
  SkeletonVariant,
} from '@gild-ui/shared/props/Skeleton'

export interface SkeletonProps
  extends
    Omit<HTMLAttributes<HTMLSpanElement>, keyof SkeletonOwnProps | 'style'>,
    SkeletonOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<SkeletonSlot>
}

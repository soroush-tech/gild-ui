import type { HTMLAttributes } from 'vue'
import type { SkeletonOwnProps, SkeletonSlot } from '@gild-ui/shared/props/Skeleton'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  SkeletonAnimation,
  SkeletonOwnerState,
  SkeletonRadius,
  SkeletonSlot,
  SkeletonThemeConfig,
  SkeletonVariant,
} from '@gild-ui/shared/props/Skeleton'

/** The props of `Skeleton`: its own props, and the attributes and listeners of the root in Vue's form. */
export type SkeletonProps = SkeletonOwnProps &
  Omit<HTMLAttributes, keyof SkeletonOwnProps | 'style'> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<SkeletonSlot>
  }

/** The slots of the `Skeleton` component: the content it takes the size of, kept invisible. */
export interface SkeletonSlots {
  default?: Slot
}

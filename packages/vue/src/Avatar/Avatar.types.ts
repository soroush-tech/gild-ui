import type { AvatarOmittedProps, AvatarOwnProps, AvatarSlot } from '@gild-ui/shared/props/Avatar'
import type { SlotProps } from '../overrides'
import type { FlexProps } from '../Flex/Flex.types'
import type { Slot } from '../props'

export type {
  AvatarOwnerState,
  AvatarRingColor,
  AvatarRingWidth,
  AvatarSize,
  AvatarSlot,
  AvatarThemeConfig,
  AvatarVariant,
} from '@gild-ui/shared/props/Avatar'

/** The props of `Avatar`: Flex's but the padding, its image and its look. What shows when no image loads is the default slot. */
export type AvatarProps = Omit<Omit<FlexProps, AvatarOmittedProps>, keyof AvatarOwnProps> &
  AvatarOwnProps & {
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<AvatarSlot>
  }

/** The slots of the `Avatar` component: what shows when no image loads (initials, an icon). */
export interface AvatarSlots {
  default?: Slot
}

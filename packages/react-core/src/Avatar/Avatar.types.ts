import type { SlotProps } from '#overrides'
import type { AvatarOmittedProps, AvatarOwnProps, AvatarSlot } from '@gild-ui/shared/props/Avatar'
import type { FlexProps } from '../Flex/Flex.types'

export type {
  AvatarVariant,
  AvatarSize,
  AvatarRingColor,
  AvatarRingWidth,
  AvatarOwnerState,
  AvatarSlot,
  AvatarThemeConfig,
} from '@gild-ui/shared/props/Avatar'

export interface AvatarProps extends Omit<FlexProps, AvatarOmittedProps>, AvatarOwnProps {
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<AvatarSlot>
}

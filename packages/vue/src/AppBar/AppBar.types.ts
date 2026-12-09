import type { AppBarOwnProps } from '@gild-ui/shared/props/AppBar'
import type { FlexProps } from '../Flex/Flex.types'
import type { Slot } from '../props'

export type {
  AppBarColor,
  AppBarOwnerState,
  AppBarPosition,
  AppBarSize,
  AppBarSlot,
  AppBarThemeConfig,
} from '@gild-ui/shared/props/AppBar'

/** The props of `AppBar`: Flex's, with the bar's own in place of `size` and `position`, and no `bg` (`color` is the bar's). */
export type AppBarProps = Omit<Omit<FlexProps, 'bg'>, keyof AppBarOwnProps> & AppBarOwnProps

/** The slots of the `AppBar` component: the content. */
export interface AppBarSlots {
  default?: Slot
}

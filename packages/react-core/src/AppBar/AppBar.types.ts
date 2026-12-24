import type { AppBarOwnProps } from '@gild-ui/shared/props/AppBar'
import type { FlexProps } from '../Flex/Flex.types'

export type {
  AppBarColor,
  AppBarPosition,
  AppBarSize,
  AppBarOwnerState,
  AppBarSlot,
  AppBarThemeConfig,
} from '@gild-ui/shared/props/AppBar'

/** Flex's props, with the bar's own in place of Flex's `size` and `position`, and no `bg` (`color` is the bar's). */
export interface AppBarProps
  extends Omit<Omit<FlexProps, 'bg'>, keyof AppBarOwnProps>, AppBarOwnProps {}

import type { NavTreeOwnProps } from '@gild-ui/shared/props/NavTree'
import type { FlexProps } from '../Flex/Flex.types'
import type { Slot } from '../props'

export type {
  NavTreeOwnerState,
  NavTreeSlot,
  NavTreeThemeConfig,
} from '@gild-ui/shared/props/NavTree'

/** The props of `NavTree`: those of `Flex`, and its own. */
export type NavTreeProps = Omit<FlexProps, 'color'> & NavTreeOwnProps

/** The slots of the `NavTree` component: its `NavGroup`s and `NavLink`s. */
export interface NavTreeSlots {
  default?: Slot
}

import type { FlexOwnProps } from '@gild-ui/shared/props/Flex'
import type { ViewProps } from '../View/View.types'
import type { Slot } from '../props'

export type {
  FlexOwnerState,
  FlexSlot,
  FlexThemeConfig,
  GapToken,
} from '@gild-ui/shared/props/Flex'

/** The props of `Flex`: View's, and the flexbox props. */
export type FlexProps = ViewProps & FlexOwnProps

/** The slots of the `Flex` component: the content. */
export interface FlexSlots {
  default?: Slot
}

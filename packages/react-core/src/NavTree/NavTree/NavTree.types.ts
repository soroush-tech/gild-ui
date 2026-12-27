import type { NavTreeOwnProps } from '@gild-ui/shared/props/NavTree'
import type { FlexProps } from '#src/Flex/Flex.types'

export type {
  NavTreeOwnerState,
  NavTreeSlot,
  NavTreeThemeConfig,
} from '@gild-ui/shared/props/NavTree'

/** The props of `NavTree`: those of `Flex`, and its own. */
export interface NavTreeProps extends Omit<FlexProps, 'color'>, NavTreeOwnProps {}

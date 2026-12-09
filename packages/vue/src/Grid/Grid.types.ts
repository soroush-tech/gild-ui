import type { GridOwnProps } from '@gild-ui/shared/props/Grid'
import type { ViewProps } from '../View/View.types'
import type { Slot } from '../props'

export type {
  GapToken,
  GridOwnerState,
  GridSlot,
  GridThemeConfig,
} from '@gild-ui/shared/props/Grid'

/**
 * The props of `Grid`: View's, with `layout` the grid's own (the columns of `theme.layout` as well as
 * its frame), and the grid and flexbox props.
 */
export type GridProps = Omit<ViewProps, 'layout'> & GridOwnProps

/** The slots of the `Grid` component: its items. */
export interface GridSlots {
  default?: Slot
}

import type { ViewProps } from '../View/View.types'
import type { Slot, Tag } from '../props'

export type {
  TableContainerOwnerState,
  TableContainerSlot,
  TableContainerThemeConfig,
} from '@gild-ui/shared/props/TableContainer'

/** The props of `TableContainer`: a `View`'s, and `as`. */
export type TableContainerProps = ViewProps & {
  /** The element it renders as: a tag name or a Vue component. Default: `'div'`. */
  as?: Tag
}

/** The slots of the `TableContainer` component: its table. */
export interface TableContainerSlots {
  default?: Slot
}

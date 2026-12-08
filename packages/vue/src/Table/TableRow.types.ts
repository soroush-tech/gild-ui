import type { HTMLAttributes } from 'vue'
import type { TableRowOwnProps } from '@gild-ui/shared/props/TableRow'
import type { StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  TableRowBackgroundToken,
  TableRowBorderColorToken,
  TableRowColor,
  TableRowOwnerState,
  TableRowSlot,
  TableRowThemeConfig,
} from '@gild-ui/shared/props/TableRow'

/** The props of `TableRow`: its own props, and the attributes and listeners of the `tr` in Vue's form. */
export type TableRowProps = TableRowOwnProps &
  Omit<Omit<HTMLAttributes, 'style'>, keyof TableRowOwnProps> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
    /** The element it renders as: a tag name or a Vue component. Default: `'tr'`. */
    as?: Tag
  }

/** The slots of the `TableRow` component: its cells. */
export interface TableRowSlots {
  default?: Slot
}

import type { ThHTMLAttributes } from 'vue'
import type { TableCellOwnProps } from '@gild-ui/shared/props/TableCell'
import type { StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  TableCellAlign,
  TableCellBackgroundToken,
  TableCellBorderColorToken,
  TableCellColorToken,
  TableCellOwnerState,
  TableCellSlot,
  TableCellSortDirection,
  TableCellThemeConfig,
  TableCellVariant,
} from '@gild-ui/shared/props/TableCell'

/** The props of `TableCell`: its own props, and the attributes and listeners of the `td`/`th` in Vue's form. */
export type TableCellProps = TableCellOwnProps &
  Omit<Omit<ThHTMLAttributes, 'style'>, keyof TableCellOwnProps> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
    /** The element it renders as: a tag name or a Vue component. Default: `'th'` in a head, else `'td'`. */
    as?: Tag
  }

/** The slots of the `TableCell` component: its content. */
export interface TableCellSlots {
  default?: Slot
}

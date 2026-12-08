import type { TableHTMLAttributes } from 'vue'
import type { TableOwnProps } from '@gild-ui/shared/props/Table'
import type { StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  TableAlign,
  TableBackgroundToken,
  TableBorderColorToken,
  TableOwnerState,
  TableSize,
  TableSlot,
  TableThemeConfig,
} from '@gild-ui/shared/props/Table'

/**
 * The props of `Table`: its own props, and the attributes and listeners of the `table` in Vue's form
 * (but `cellpadding` and `width`, which the own props replace).
 */
export type TableProps = TableOwnProps &
  Omit<Omit<TableHTMLAttributes, 'style' | 'cellpadding'>, keyof TableOwnProps> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
    /** The element it renders as: a tag name or a Vue component. Default: `'table'`. */
    as?: Tag
  }

/** The slots of the `Table` component: its sections. */
export interface TableSlots {
  default?: Slot
}

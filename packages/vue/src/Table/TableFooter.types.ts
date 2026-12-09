import type { HTMLAttributes } from 'vue'
import type { TableFooterOwnProps } from '@gild-ui/shared/props/TableFooter'
import type { StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  TableFooterBackgroundToken,
  TableFooterBorderColorToken,
  TableFooterColorToken,
  TableFooterOwnerState,
  TableFooterSlot,
  TableFooterThemeConfig,
} from '@gild-ui/shared/props/TableFooter'

/** The props of `TableFooter`: its own props, and the attributes and listeners of the `tfoot` in Vue's form. */
export type TableFooterProps = TableFooterOwnProps &
  Omit<Omit<HTMLAttributes, 'style'>, keyof TableFooterOwnProps> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
    /** The element it renders as: a tag name or a Vue component. Default: `'tfoot'`. */
    as?: Tag
  }

/** The slots of the `TableFooter` component: its rows. */
export interface TableFooterSlots {
  default?: Slot
}

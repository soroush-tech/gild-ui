import type { HTMLAttributes } from 'vue'
import type { TableHeadOwnProps } from '@gild-ui/shared/props/TableHead'
import type { StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  TableHeadBackgroundToken,
  TableHeadBorderColorToken,
  TableHeadColorToken,
  TableHeadOwnerState,
  TableHeadSlot,
  TableHeadThemeConfig,
} from '@gild-ui/shared/props/TableHead'

/** The props of `TableHead`: its own props, and the attributes and listeners of the `thead` in Vue's form. */
export type TableHeadProps = TableHeadOwnProps &
  Omit<Omit<HTMLAttributes, 'style'>, keyof TableHeadOwnProps> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
    /** The element it renders as: a tag name or a Vue component. Default: `'thead'`. */
    as?: Tag
  }

/** The slots of the `TableHead` component: its rows. */
export interface TableHeadSlots {
  default?: Slot
}

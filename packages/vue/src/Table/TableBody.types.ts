import type { HTMLAttributes } from 'vue'
import type { TableBodyOwnProps } from '@gild-ui/shared/props/TableBody'
import type { StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  TableBodyBackgroundToken,
  TableBodyBorderColorToken,
  TableBodyColorToken,
  TableBodyOwnerState,
  TableBodySlot,
  TableBodyThemeConfig,
} from '@gild-ui/shared/props/TableBody'

/** The props of `TableBody`: its own props, and the attributes and listeners of the `tbody` in Vue's form. */
export type TableBodyProps = TableBodyOwnProps &
  Omit<Omit<HTMLAttributes, 'style'>, keyof TableBodyOwnProps> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
    /** The element it renders as: a tag name or a Vue component. Default: `'tbody'`. */
    as?: Tag
  }

/** The slots of the `TableBody` component: its rows. */
export interface TableBodySlots {
  default?: Slot
}
